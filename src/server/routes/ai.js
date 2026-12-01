import { Router } from '../http.js';
import { authRequired } from '../middleware.js';
import { findUser, readUserDb, writeDb } from '../store.js';
import { recordActivity } from '../services.js';
import { buildChatContext, buildCoachInput, generateChat, generateCoach, sanitizeMessages, streamChat } from '../ai.js';
import { buildState } from '../state.js';

const router = Router();
router.use(authRequired);

// Simple per-user, per-route rate limits (requests per minute).
function limiter(max) {
  const calls = new Map();
  return (req, res, next) => {
    const now = Date.now();
    const recent = (calls.get(req.userId) || []).filter((t) => now - t < 60000);
    if (recent.length >= max) return res.status(429).json({ message: 'You are sending requests too fast. Please wait a moment.' });
    calls.set(req.userId, [...recent, now]);
    return next();
  };
}

async function loadState(req, res, { countsAsStudy = false } = {}) {
  const db = await readUserDb(req.userId);
  const user = findUser(db, req.userId);
  if (!user?.profile) { res.status(409).json({ message: 'Complete your profile first.', needsOnboarding: true }); return null; }
  // Studying with the AI keeps the daily streak alive (one write per day at most).
  if (countsAsStudy && !user.activity?.days?.[req.today]) {
    recordActivity(user, req.today, 'ai');
    await writeDb(db).catch(() => {});
  }
  return buildState(user, req.today);
}
const langOf = (req) => (req.body?.lang === 'en' ? 'en' : 'vi');
const contextOf = (state) => buildChatContext(state.profile, state.analysis, state.progress, state.tasks, {
  soft: state.soft, overview: state.overview, next: state.next, streak: state.streak, history: state.assessment.history, schedule: state.schedule, quiz: state.marks.quiz,
  lessons: { done: state.overview.lessonsDone, total: state.overview.lessonsTotal }
});

router.post('/coach', limiter(10), async (req, res) => {
  const state = await loadState(req, res);
  if (!state) return undefined;
  const input = buildCoachInput(state.profile, state.analysis, state.progress, state.soft);
  return res.json(await generateCoach(input, langOf(req)));
});

router.post('/chat', limiter(30), async (req, res) => {
  const state = await loadState(req, res);
  if (!state) return undefined;
  try { return res.json(await generateChat(req.body?.messages, contextOf(state), langOf(req))); }
  catch (error) { return res.status(400).json({ message: error.message }); }
});

// Server-sent events: meta → delta… → done (or error).
router.post('/chat/stream', limiter(30), async (req, res) => {
  const state = await loadState(req, res, { countsAsStudy: true });
  if (!state) return undefined;
  try { sanitizeMessages(req.body?.messages); } catch (error) { return res.status(400).json({ message: error.message }); }
  res.writeHead(200, { 'Content-Type': 'text/event-stream; charset=utf-8', 'Cache-Control': 'no-cache, no-transform', 'X-Accel-Buffering': 'no' });
  const controller = new AbortController();
  // 'close' on the response fires when the client disconnects (or after we end).
  res.on('close', () => { if (!res.writableEnded) controller.abort(); });
  const send = (event, data) => { if (!res.writableEnded) res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`); };
  try { await streamChat(req.body?.messages, contextOf(state), langOf(req), send, controller.signal); }
  catch (error) { send('error', { message: error.message }); }
  if (!res.writableEnded) res.end();
  return undefined;
});

export default router;
