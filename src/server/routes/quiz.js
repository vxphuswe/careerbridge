import { Router } from '../http.js';
import { authRequired } from '../middleware.js';
import { findUser, publicUser, readUserDb, writeDb } from '../store.js';
import { analyseProfile, analyseSoft, cleanSoftEntry, generateTasks, recordActivity, requirementNames, snapshotFromAnalysis } from '../services.js';
import { buildSoftTest, buildTechTest, buildTopicQuiz, gradeSoft, gradeTech, gradeTopic } from '../quiz.js';
import { TOPIC_QUESTIONS } from '../content/quiz_tech.js';
import { buildState, emptyAssessment, stageOf } from '../state.js';

const router = Router();
router.use(authRequired);
const needsProfile = (res) => res.status(409).json({ message: 'Complete your profile to generate a learning plan.', needsOnboarding: true });

async function load(req, res) {
  const db = await readUserDb(req.userId);
  const user = findUser(db, req.userId);
  if (!user?.profile) { needsProfile(res); return {}; }
  return { db, user };
}

// Rebuild the roadmap only while nothing has been started, so progress is never lost.
function refreshPlan(user, today) {
  const stage = stageOf(user);
  const tasks = user.tasks || [];
  const analysis = analyseProfile(user.profile, user.assessment, tasks, stage);
  const untouched = tasks.every((task) => task.status === 'todo');
  if (untouched) {
    user.tasks = generateTasks(user.profile, analysis.gaps, { stage, soft: user.soft || {}, today });
    user.planGeneratedAt = new Date().toISOString();
  }
  user.analysis = analysis;
  return untouched;
}

// ── Technical skill test ──
router.get('/technical', async (req, res) => {
  const { user } = await load(req, res);
  if (!user) return undefined;
  return res.json(buildTechTest(requirementNames(user.profile, stageOf(user))));
});

router.post('/technical', async (req, res) => {
  const { db, user } = await load(req, res);
  if (!user) return undefined;
  const stage = stageOf(user);
  const results = gradeTech(req.body || {}, requirementNames(user.profile, stage));
  if (!results.length) return res.status(400).json({ message: 'Please answer the test before submitting.' });
  const assessment = user.assessment || emptyAssessment();
  assessment.measured = { ...(assessment.measured || {}) };
  assessment.ratings = { ...(assessment.ratings || {}) };
  for (const r of results) {
    assessment.measured[r.skill] = r;
    assessment.ratings[r.skill] = r.level; // keeps older screens and the AI context consistent
  }
  user.assessment = assessment;
  const analysis = analyseProfile(user.profile, assessment, user.tasks || [], stage);
  const stageHistory = (assessment.history || []).filter((item) => (item.stage || 1) === stage);
  const soft = analyseSoft(user.soft || {}, user.tasks || []);
  assessment.history = [...(assessment.history || []), snapshotFromAnalysis(analysis, stageHistory.length === 0 ? 'baseline' : 'test', { soft: soft.average })].slice(-30);
  const regenerated = refreshPlan(user, req.today);
  recordActivity(user, req.today, 'test');
  await writeDb(db);
  return res.json({ results, tasksRegenerated: regenerated, user: publicUser(user), state: buildState(user, req.today) });
});

// ── Soft-skill test (situational judgement + behaviour frequency + validity) ──
router.get('/soft', async (req, res) => {
  const { user } = await load(req, res);
  if (!user) return undefined;
  return res.json(buildSoftTest());
});

router.post('/soft', async (req, res) => {
  const { db, user } = await load(req, res);
  if (!user) return undefined;
  const { results, validity } = gradeSoft(req.body?.answers || {}, { partial: Boolean(req.body?.partial) });
  if (!results.length) return res.status(400).json({ message: 'Please answer the test before submitting.' });
  user.soft = user.soft || {};
  for (const r of results) user.soft[r.skill] = cleanSoftEntry(r.skill, { test: r }, user.soft[r.skill]);
  refreshPlan(user, req.today);
  recordActivity(user, req.today, 'test');
  await writeDb(db);
  return res.json({ results, validity, state: buildState(user, req.today) });
});

// ── 20-question review at the end of a lesson topic ──
router.get('/topic/:id', async (req, res) => {
  const quiz = buildTopicQuiz(req.params.id);
  if (!quiz) return res.status(404).json({ message: 'Unknown lesson.' });
  return res.json(quiz);
});

router.post('/topic/:id', async (req, res) => {
  if (!TOPIC_QUESTIONS[req.params.id]) return res.status(404).json({ message: 'Unknown lesson.' });
  const result = gradeTopic(req.params.id, req.body?.answers || {}, req.body?.ids);
  if (!result) return res.status(400).json({ message: 'Please answer the test before submitting.' });
  const { db, user } = await load(req, res);
  if (!user) return undefined;
  user.marks = { lessons: {}, path: {}, quiz: {}, ...(user.marks || {}) };
  const previous = user.marks.quiz?.[req.params.id] || {};
  user.marks.quiz = { ...(user.marks.quiz || {}), [req.params.id]: { best: Math.max(previous.best || 0, result.percent), last: result.percent, attempts: (previous.attempts || 0) + 1, at: new Date().toISOString() } };
  recordActivity(user, req.today, 'quiz');
  await writeDb(db);
  return res.json({ ...result, state: buildState(user, req.today) });
});

export default router;
