import { Router } from '../http.js';
import { authRequired } from '../middleware.js';
import { findUser, publicUser, readUserDb, writeDb } from '../store.js';
import { addDays, buildPlan, daysBetween, DEFAULT_PLAN_DAYS, isDateKey, MAX_PLAN_DAYS, MIN_PLAN_DAYS } from '../services.js';
import { buildState, stageOf } from '../state.js';

const router = Router();
router.use(authRequired);

const text = (value, max) => String(value ?? '').trim().slice(0, max);
// The roadmap is planned backwards from the application date (default: one month from today).
function normaliseProfile(body, today) {
  const date = text(body.targetHireDate, 10) || addDays(today, DEFAULT_PLAN_DAYS);
  return {
    fullName: text(body.fullName, 80),
    age: body.age === '' || body.age == null ? '' : Number(body.age),
    major: text(body.major, 120),
    targetRole: text(body.targetRole, 120),
    interests: text(body.interests, 500),
    currentSkills: text(body.currentSkills, 800),
    careerGoal: text(body.careerGoal, 600),
    jobDescription: text(body.jobDescription, 4000),
    dailyMinutes: Math.max(10, Math.min(240, Number(body.dailyMinutes) || 45)),
    targetHireDate: date,
    // Kept for older code paths and exports: the length of the plan in (rounded) months.
    timelineMonths: isDateKey(date) ? Math.max(1, Math.min(12, Math.round(daysBetween(today, date) / 30) || 1)) : 1
  };
}

router.get('/', async (req, res) => {
  const user = findUser(await readUserDb(req.userId), req.userId);
  res.json({ profile: user.profile || null });
});

router.post('/', async (req, res) => {
  const profile = normaliseProfile(req.body || {}, req.today);
  if (!profile.fullName || !profile.major) return res.status(400).json({ message: 'Please enter your name and field of study.' });
  if (profile.age !== '' && (!Number.isFinite(profile.age) || profile.age < 14 || profile.age > 100)) return res.status(400).json({ message: 'Please enter a valid age.' });
  if (!isDateKey(profile.targetHireDate)) return res.status(400).json({ message: 'Please enter a valid target date.' });
  const days = daysBetween(req.today, profile.targetHireDate);
  if (days < MIN_PLAN_DAYS) return res.status(400).json({ message: 'Pick an application date at least 7 days from today.' });
  if (days > MAX_PLAN_DAYS) return res.status(400).json({ message: 'Pick an application date within the next 12 months.' });
  const db = await readUserDb(req.userId);
  const user = findUser(db, req.userId);
  const plan = buildPlan(profile, user.assessment, { stage: stageOf(user), soft: user.soft || {}, today: req.today });
  user.profile = profile;
  user.analysis = plan.analysis;
  user.tasks = plan.tasks;
  user.archive = {}; // a new profile means a new roadmap for every stage
  user.planGeneratedAt = new Date().toISOString();
  await writeDb(db);
  return res.json({ user: publicUser(user), profile: user.profile, state: buildState(user, req.today) });
});

export default router;
