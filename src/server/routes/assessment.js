import { Router } from '../http.js';
import { authRequired } from '../middleware.js';
import { findUser, publicUser, readUserDb, writeDb } from '../store.js';
import { analyseProfile, analyseSoft, cleanSoftEntry, generateTasks, recordActivity, requirementNames, snapshotFromAnalysis, TARGET_LEVEL } from '../services.js';
import { SOFT_SKILLS } from '../catalog.js';
import { buildState, emptyAssessment, stageOf } from '../state.js';

const router = Router();
router.use(authRequired);
const needsProfile = (res) => res.status(409).json({ message: 'Complete your profile to generate a learning plan.', needsOnboarding: true });

router.get('/', async (req, res) => {
  const user = findUser(await readUserDb(req.userId), req.userId);
  if (!user?.profile) return needsProfile(res);
  const stage = stageOf(user);
  const assessment = user.assessment || emptyAssessment();
  const analysis = analyseProfile(user.profile, assessment, user.tasks || [], stage);
  return res.json({
    stage, skills: analysis.skills, soft: analyseSoft(user.soft || {}, user.tasks || []).items, target: TARGET_LEVEL,
    history: (assessment.history || []).filter((item) => (item.stage || 1) === stage), averageCurrent: analysis.averageCurrent
  });
});

// Save a self-assessment (first baseline or a re-assessment). Every save adds a snapshot so
// progress can be compared before and after practice. Soft-skill self ratings can be sent in
// the same request: { ratings: {...}, soft: { Teamwork: 3 } }.
router.post('/', async (req, res) => {
  const db = await readUserDb(req.userId);
  const user = findUser(db, req.userId);
  if (!user?.profile) return needsProfile(res);
  const stage = stageOf(user);
  const valid = new Set(requirementNames(user.profile, stage));
  const incoming = req.body?.ratings && typeof req.body.ratings === 'object' ? req.body.ratings : {};
  const ratings = {};
  for (const [skill, value] of Object.entries(incoming)) {
    const rating = Math.round(Number(value));
    if (valid.has(skill) && rating >= 1 && rating <= 5) ratings[skill] = rating;
  }
  const softIncoming = req.body?.soft && typeof req.body.soft === 'object' ? req.body.soft : {};
  user.soft = user.soft || {};
  let softSaved = 0;
  for (const [name, value] of Object.entries(softIncoming)) {
    if (!SOFT_SKILLS[name]) continue;
    user.soft[name] = cleanSoftEntry(name, { self: value }, user.soft[name]);
    if (user.soft[name].self) softSaved += 1;
  }
  if (!Object.keys(ratings).length && !softSaved) return res.status(400).json({ message: 'Please rate at least one skill.' });

  const assessment = user.assessment || emptyAssessment();
  assessment.ratings = { ...(assessment.ratings || {}), ...ratings };
  const tasks = user.tasks || [];
  const analysis = analyseProfile(user.profile, assessment, tasks, stage);
  const soft = analyseSoft(user.soft, tasks);
  const stageHistory = (assessment.history || []).filter((item) => (item.stage || 1) === stage);
  assessment.history = [...(assessment.history || []), snapshotFromAnalysis(analysis, stageHistory.length === 0 ? 'baseline' : 'reassessment', { soft: soft.average })].slice(-30);
  user.assessment = assessment;
  user.analysis = analysis;
  recordActivity(user, req.today, 'assessment');

  // Rebuild the roadmap only while nothing has been started, so progress is never lost.
  const untouched = tasks.every((task) => task.status === 'todo');
  if (untouched) {
    user.tasks = generateTasks(user.profile, analysis.gaps, { stage, soft: user.soft, today: req.today });
    user.planGeneratedAt = new Date().toISOString();
  }
  await writeDb(db);
  return res.json({ user: publicUser(user), tasksRegenerated: untouched, state: buildState(user, req.today) });
});

// Full soft-skill entry: self rating, rating from a teammate/lecturer/mentor, behaviours, evidence.
router.put('/soft/:name', async (req, res) => {
  const db = await readUserDb(req.userId);
  const user = findUser(db, req.userId);
  if (!user?.profile) return needsProfile(res);
  const name = decodeURIComponent(req.params.name);
  if (!SOFT_SKILLS[name]) return res.status(404).json({ message: 'Unknown soft skill.' });
  user.soft = user.soft || {};
  user.soft[name] = cleanSoftEntry(name, req.body || {}, user.soft[name]);
  await writeDb(db);
  return res.json({ entry: user.soft[name], state: buildState(user, req.today) });
});

export default router;
