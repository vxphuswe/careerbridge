import { Router } from '../http.js';
import { authRequired } from '../middleware.js';
import { findUser, readUserDb, writeDb } from '../store.js';
import { analyseProfile, generateTasks, MAX_STAGE, normaliseStage, progressOf, recordActivity, UNLOCK_PERCENT } from '../services.js';
import { buildState, emptyAssessment, stageOf } from '../state.js';
import { LESSON_IDS } from '../content/lessons.js';

const router = Router();
router.use(authRequired);
const needsProfile = (res) => res.status(409).json({ message: 'Complete your profile to generate a learning plan.', needsOnboarding: true });

function loadUser(req, res, db) {
  const user = findUser(db, req.userId);
  if (!user?.profile) { needsProfile(res); return null; }
  return user;
}

router.get('/', async (req, res) => {
  const db = await readUserDb(req.userId);
  const user = loadUser(req, res, db);
  if (!user) return undefined;
  // Older accounts may have a profile without tasks: build the roadmap once.
  if (!user.tasks?.length) {
    const analysis = analyseProfile(user.profile, user.assessment || emptyAssessment(), [], stageOf(user));
    user.tasks = generateTasks(user.profile, analysis.gaps, { stage: stageOf(user), soft: user.soft || {}, today: req.today });
    user.planGeneratedAt = new Date().toISOString();
    await writeDb(db);
  }
  return res.json(buildState(user, req.today));
});

// Task changes return the task and the fresh state so every chart updates at once.
async function withTask(req, res, change) {
  const db = await readUserDb(req.userId);
  const user = loadUser(req, res, db);
  if (!user) return undefined;
  const task = (user.tasks || []).find((item) => item.id === req.params.taskId);
  if (!task) return res.status(404).json({ message: 'Task not found.' });
  const error = change(task, user);
  if (error) return res.status(400).json({ message: error });
  await writeDb(db);
  return res.json({ task, state: buildState(user, req.today) });
}

router.patch('/tasks/:taskId/start', async (req, res) => withTask(req, res, (task) => {
  if (task.status === 'completed') return 'This task has already been completed.';
  task.status = 'in_progress';
  task.startedAt = new Date().toISOString();
  return null;
}));
router.patch('/tasks/:taskId/complete', async (req, res) => withTask(req, res, (task, user) => {
  task.status = 'completed';
  task.completedAt = new Date().toISOString();
  recordActivity(user, req.today, 'task');
  return null;
}));
router.patch('/tasks/:taskId/reset', async (req, res) => withTask(req, res, (task) => {
  task.status = 'todo';
  task.startedAt = null;
  task.completedAt = null;
  return null;
}));

const FEEDBACK_VALUES = ['yes', 'partly', 'no'];
router.post('/feedback', async (req, res) => {
  const db = await readUserDb(req.userId);
  const user = loadUser(req, res, db);
  if (!user) return undefined;
  const next = { ...(user.feedback || {}) };
  for (const key of ['fit', 'understanding']) {
    if (req.body?.[key] === undefined) continue;
    if (!FEEDBACK_VALUES.includes(req.body[key])) return res.status(400).json({ message: 'Invalid feedback value.' });
    next[key] = req.body[key];
  }
  next.updatedAt = new Date().toISOString();
  user.feedback = next;
  await writeDb(db);
  return res.json({ feedback: next });
});

// Lesson completion and learning-path checklist ticks are stored per account (not per browser).
const PATH_KEY = /^p[1-3]-\d{1,2}$/;
router.post('/marks', async (req, res) => {
  const kind = req.body?.kind;
  const items = Array.isArray(req.body?.items) ? req.body.items : [{ id: req.body?.id, done: req.body?.done }];
  if (kind !== 'lesson' && kind !== 'path') return res.status(400).json({ message: 'Unknown item type.' });
  const clean = [];
  for (const item of items.slice(0, 100)) {
    const id = String(item?.id || '');
    if (kind === 'lesson' && !LESSON_IDS.has(id)) return res.status(400).json({ message: 'Unknown lesson.' });
    if (kind === 'path' && !PATH_KEY.test(id)) return res.status(400).json({ message: 'Unknown checklist item.' });
    clean.push([id, Boolean(item.done)]);
  }
  const db = await readUserDb(req.userId);
  const user = loadUser(req, res, db);
  if (!user) return undefined;
  user.marks = { lessons: {}, path: {}, ...(user.marks || {}) };
  const bucket = kind === 'lesson' ? 'lessons' : 'path';
  user.marks[bucket] = { ...(user.marks[bucket] || {}) };
  for (const [id, done] of clean) user.marks[bucket][id] = done;
  if (clean.some(([, done]) => done)) recordActivity(user, req.today, kind);
  await writeDb(db);
  return res.json({ marks: user.marks, state: buildState(user, req.today) });
});

// Move between stage 1 (internship foundation) and stage 2 (advanced). The tasks of the stage
// being left are archived, so going back restores the old roadmap and its progress.
router.post('/stage', async (req, res) => {
  const target = Math.round(Number(req.body?.stage));
  if (!(target >= 1 && target <= MAX_STAGE)) return res.status(400).json({ message: 'This stage does not exist.' });
  const db = await readUserDb(req.userId);
  const user = loadUser(req, res, db);
  if (!user) return undefined;
  const current = stageOf(user);
  if (target === current) return res.json(buildState(user, req.today));
  const progress = progressOf(user.tasks || []);
  if (target > current && progress.percent < UNLOCK_PERCENT && !req.body?.force) {
    return res.status(409).json({ message: 'Finish at least 80% of this roadmap, or confirm to move on anyway.', needsConfirm: true, percent: progress.percent });
  }
  user.archive = user.archive || {};
  user.archive[current] = { tasks: user.tasks || [], planGeneratedAt: user.planGeneratedAt, archivedAt: new Date().toISOString() };
  const saved = user.archive[target];
  if (saved?.tasks?.length) {
    user.tasks = saved.tasks;
    user.planGeneratedAt = saved.planGeneratedAt;
  } else {
    const analysis = analyseProfile(user.profile, user.assessment || emptyAssessment(), [], target);
    user.tasks = generateTasks(user.profile, analysis.gaps, { stage: target, soft: user.soft || {}, today: req.today });
    user.planGeneratedAt = new Date().toISOString();
  }
  user.stage = normaliseStage(target);
  user.stageHistory = [...(user.stageHistory || []), { from: current, to: target, percent: progress.percent, at: new Date().toISOString() }].slice(-20);
  await writeDb(db);
  return res.json(buildState(user, req.today));
});

export default router;
