// The full student state shared by GET /api/plan, mutations and the AI context.
import { SKILLS, SOFT_SKILLS } from './catalog.js';
import { analyseProfile, analyseSoft, buildOverview, isDateKey, localDateKey, nextSteps, normaliseStage, planDays, progressOf, streakOf } from './services.js';
import { LESSON_COUNT, TOPICS } from './content/lessons.js';

export const emptyAssessment = () => ({ ratings: {}, measured: {}, history: [] });
export const stageOf = (user) => normaliseStage(user?.stage || 1);

// The date the student sees on their own device (sent by the browser), so "today" is right
// even when the server runs in another time zone (Vercel runs in UTC, Vietnam is UTC+7).
export function todayOf(req) {
  const server = localDateKey();
  const value = String(req?.headers?.['x-local-date'] || '');
  if (!isDateKey(value)) return server;
  const diff = Math.abs((new Date(`${value}T12:00:00Z`) - new Date(`${server}T12:00:00Z`)) / 86400000);
  return diff <= 1 ? value : server;
}

// Every roadmap task links to the lesson that teaches it, so "Start" opens the lesson directly.
const topicFor = (task) => {
  if (task.kind === 'soft') return TOPICS.find((t) => t.id === 'soft');
  return TOPICS.find((t) => new RegExp(t.match, 'i').test(task.skill)) || TOPICS.find((t) => t.id === 'career');
};
export function lessonForTask(task) {
  const topic = topicFor(task);
  if (!topic?.lessons?.length) return null;
  const variants = (SKILLS[task.skill]?.tasks || SOFT_SKILLS[task.skill]?.tasks || []).map(([en]) => en);
  const index = Math.max(0, variants.indexOf(task.title));
  const lesson = topic.lessons[Math.floor((index * topic.lessons.length) / Math.max(1, variants.length))] || topic.lessons[0];
  return { topicId: topic.id, lessonId: lesson.id, lessonTitle: lesson.title };
}

export function buildState(user, today = localDateKey()) {
  const stage = stageOf(user);
  const tasks = (user.tasks || []).map((task) => ({ ...task, ...lessonForTask(task) }));
  const assessment = user.assessment || emptyAssessment();
  const analysis = analyseProfile(user.profile, assessment, tasks, stage);
  const soft = analyseSoft(user.soft || {}, tasks);
  const progress = progressOf(tasks);
  const marks = { lessons: user.marks?.lessons || {}, path: user.marks?.path || {}, quiz: user.marks?.quiz || {} };
  let todayTasks = tasks.filter((task) => task.dueDate === today);
  if (!todayTasks.length) {
    const nextTask = tasks.find((task) => task.status !== 'completed');
    if (nextTask) todayTasks = [nextTask];
  }
  const lastTask = tasks.at(-1);
  return {
    stage,
    today,
    profile: user.profile,
    analysis,
    soft,
    assessment: { ratings: assessment.ratings || {}, history: (assessment.history || []).filter((h) => (h.stage || 1) === stage) },
    tasks,
    progress,
    todayTasks,
    overview: buildOverview({ profile: user.profile, analysis, soft, progress, marks, lessonsTotal: LESSON_COUNT }),
    next: nextSteps(user.profile, stage, progress.percent),
    marks,
    streak: streakOf(user.activity, today),
    schedule: { days: tasks.length || planDays(user.profile || {}, today), start: tasks[0]?.dueDate || today, end: lastTask?.dueDate || today, applyDate: user.profile?.targetHireDate || null },
    feedback: user.feedback || null,
    stageHistory: user.stageHistory || [],
    planGeneratedAt: user.planGeneratedAt || null
  };
}
