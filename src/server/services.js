import crypto from 'node:crypto';
import { CAREER_LADDER, COMMUNITIES, ROLES, SKILLS, SOFT_NAMES, SOFT_SKILLS, VERIFIER_ROLES, roleFor } from './catalog.js';

export const TARGET_LEVEL = 80;
export const STRONG_LEVEL = 60;
export const RATING_SCORE = { 1: 15, 2: 35, 3: 55, 4: 75, 5: 92 };
const EVIDENCE_PER_TASK = 4;
const EVIDENCE_CAP = 20;
export const MAX_STAGE = 2;
export const UNLOCK_PERCENT = 80;
export const SOFT_TASK_EVERY = 7; // every 7th roadmap day practises a soft skill
const bi = (en, vi) => ({ en, vi });

// Date keys must be built from local calendar parts, not toISOString(), which
// can shift a local midnight to the previous day in UTC+ time zones.
export function localDateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export const normaliseStage = (stage) => Math.max(1, Math.min(MAX_STAGE, Math.round(Number(stage)) || 1));

export function requirementNames(profile, stage = 1) {
  const role = roleFor(profile);
  return normaliseStage(stage) === 2 ? role.advanced : role.core;
}

const descOf = (name) => SKILLS[name]?.desc.en || `Build confidence in ${name}.`;
const tasksOf = (name) => (SKILLS[name]?.tasks || []).map(([en]) => en);
const average = (values) => (values.length ? Math.round(values.reduce((a, b) => a + b, 0) / values.length) : null);

// ───────────────────────── Technical skills ─────────────────────────
// Current level = self rating (or a text-based estimate before rating) + capped evidence
// from completed practice tasks. Target 80; gap = target - current.
export function analyseProfile(profile, assessment = null, tasks = [], stage = 1) {
  stage = normaliseStage(stage);
  const names = requirementNames(profile, stage);
  const role = roleFor(profile);
  const existingText = [profile.currentSkills, profile.interests, profile.careerGoal].join(' ').toLowerCase();
  const ratings = assessment?.ratings || {};
  const measured = assessment?.measured || {};
  const completedBySkill = {};
  for (const task of tasks || []) if (task.status === 'completed' && task.kind !== 'soft') completedBySkill[task.skill] = (completedBySkill[task.skill] || 0) + 1;

  const skills = names.map((skill) => {
    const aliases = SKILLS[skill]?.aliases?.length ? SKILLS[skill].aliases : [skill.toLowerCase()];
    // Stage 2 skills are new: a mention in the profile is a weaker signal than for basics.
    const mentioned = aliases.some((alias) => existingText.includes(alias));
    const rating = Math.round(Number(ratings[skill]));
    const test = measured[skill] && Number.isFinite(Number(measured[skill].score)) ? measured[skill] : null;
    const rated = Boolean(test) || (rating >= 1 && rating <= 5);
    // A test result is the most reliable signal, then a self rating, then a mention in the profile.
    const source = test ? 'test' : rated ? 'self' : 'estimate';
    const baseScore = test ? Math.max(0, Math.min(95, Math.round(Number(test.score))))
      : rated ? RATING_SCORE[rating] : (mentioned ? (stage === 2 ? 35 : STRONG_LEVEL) : (stage === 2 ? 15 : 20));
    const completedTasks = completedBySkill[skill] || 0;
    const evidence = Math.min(EVIDENCE_CAP, completedTasks * EVIDENCE_PER_TASK);
    const current = Math.min(100, baseScore + evidence);
    return {
      skill, kind: SKILLS[skill]?.kind || 'technical', description: descOf(skill),
      rated, source, test: test ? { score: test.score, correct: test.correct, total: test.total, at: test.at } : null,
      rating: rated ? (test ? test.level : rating) : null, suggestedRating: rated ? (test ? test.level : rating) : (mentioned ? (stage === 2 ? 2 : 3) : 1),
      baseScore, completedTasks, evidence, current, target: TARGET_LEVEL,
      gap: Math.max(0, TARGET_LEVEL - current), strong: current >= STRONG_LEVEL, priority: null,
      exercises: tasksOf(skill).slice(0, 3)
    };
  });

  const gaps = skills
    .map((item, index) => ({ item, index }))
    .filter(({ item }) => !item.strong)
    .sort((a, b) => b.item.gap - a.item.gap || a.index - b.index)
    .map(({ item }, index) => {
      item.priority = index < 2 ? 'High' : index < 5 ? 'Medium' : 'Next step';
      return { skill: item.skill, description: item.description, priority: item.priority, current: item.current, target: item.target, gap: item.gap };
    });

  const jdText = String(profile.jobDescription || '').trim();
  const jdKeywords = [...new Set((jdText.match(/\b(html|css|javascript|typescript|react|node|sql|python|java|git|figma|excel|power bi|communication|english|api|testing|portfolio|design|data|agile|docker)\b/gi) || []).map((w) => w.toLowerCase()))].slice(0, 8);
  const strongSkills = skills.filter((item) => item.strong);
  const strengths = strongSkills.length
    ? strongSkills.slice(0, 4).map((item) => (item.source === 'test'
      ? bi(`${item.skill} is one of your stronger areas (test score ${item.baseScore}/100).`, `${SKILLS[item.skill]?.vi || item.skill} là điểm mạnh của bạn (bài test đạt ${item.baseScore}/100).`)
      : item.rated
      ? bi(`${item.skill} is one of your stronger areas (self-rated ${item.rating}/5).`, `${SKILLS[item.skill]?.vi || item.skill} là một điểm mạnh của bạn (tự đánh giá ${item.rating}/5).`)
      : bi(`Your profile already mentions ${item.skill}, so you can build on that.`, `Hồ sơ của bạn đã nhắc đến ${SKILLS[item.skill]?.vi || item.skill}, có thể xây tiếp từ đó.`)))
    : [bi('You have a clear direction; the roadmap turns it into small daily steps.', 'Bạn đã có hướng đi; lộ trình sẽ biến nó thành các bước nhỏ mỗi ngày.')];
  const weaknesses = gaps.slice(0, 3).map((gap) => bi(`${gap.skill} needs more visible evidence through practice or a small project.`, `${SKILLS[gap.skill]?.vi || gap.skill} cần thêm minh chứng qua bài thực hành hoặc dự án nhỏ.`));
  if (jdKeywords.length) weaknesses.unshift(bi(`The job description mentions ${jdKeywords.slice(0, 4).join(', ')}; compare these with your evidence.`, `Mô tả công việc nhắc đến ${jdKeywords.slice(0, 4).join(', ')}; hãy đối chiếu với minh chứng hiện có.`));

  return {
    stage, roleId: role.id, roleTitle: role.title,
    headline: bi('All the skills this role needs', 'Tổng hợp các kỹ năng cần thiết'),
    summary: gaps.length ? bi(`${skills.length} skills for the role · ${gaps.length} still below the 80 target`, `${skills.length} kỹ năng cho vị trí · ${gaps.length} kỹ năng chưa đạt mục tiêu 80`) : bi(`All ${skills.length} skills are on track — keep building evidence`, `Cả ${skills.length} kỹ năng đều đạt — tiếp tục tạo minh chứng`),
    testedCount: skills.filter((s) => s.source === 'test').length,
    strengths, weaknesses: weaknesses.slice(0, 4), gaps, skills,
    averageCurrent: average(skills.map((s) => s.current)) || 0,
    targetLevel: TARGET_LEVEL, jdKeywords, generatedAt: new Date().toISOString(), mode: 'demo'
  };
}

export function snapshotFromAnalysis(analysis, label = 'assessment', extra = {}) {
  return {
    id: crypto.randomUUID(), at: new Date().toISOString(), label, stage: analysis.stage || 1,
    average: analysis.averageCurrent,
    scores: Object.fromEntries(analysis.skills.map((item) => [item.skill, item.current])),
    ...extra
  };
}

// ───────────────────────── Soft skills ─────────────────────────
const clampRating = (value) => { const n = Math.round(Number(value)); return n >= 1 && n <= 5 ? n : null; };

// Validates one soft-skill entry coming from the client; unknown skills throw.
export function cleanSoftEntry(name, input = {}, previous = {}) {
  const meta = SOFT_SKILLS[name];
  if (!meta) throw new Error('Unknown soft skill.');
  const has = (key) => Object.prototype.hasOwnProperty.call(input, key);
  const indicators = has('indicators') && Array.isArray(input.indicators)
    ? meta.indicators.map((_, i) => Boolean(input.indicators[i]))
    : (Array.isArray(previous.indicators) ? previous.indicators : meta.indicators.map(() => false));
  return {
    self: has('self') ? clampRating(input.self) : (previous.self ?? null),
    peer: has('peer') ? clampRating(input.peer) : (previous.peer ?? null),
    verifier: has('verifier') ? (VERIFIER_ROLES.includes(input.verifier) ? input.verifier : 'peer') : (previous.verifier || 'peer'),
    verifierName: has('verifierName') ? String(input.verifierName || '').trim().slice(0, 60) : (previous.verifierName || ''),
    evidence: has('evidence') ? String(input.evidence || '').trim().slice(0, 600) : (previous.evidence || ''),
    indicators,
    test: has('test') ? input.test : (previous.test || null),
    updatedAt: new Date().toISOString()
  };
}

// Score 0-100 from four sources. Self rating counts 40% once someone else has rated (60%).
// Behaviours ticked (+3 each), written evidence (+4) and completed soft tasks (+3 each, max 9) add on top.
// A soft-skill test result (situational judgement + behaviour frequency) replaces the self rating.
export function softScore(entry = {}, completedTasks = 0) {
  const self = clampRating(entry.self);
  const peer = clampRating(entry.peer);
  const test = Number.isFinite(Number(entry.test?.score)) ? Math.max(0, Math.min(100, Number(entry.test.score))) : null;
  const own = test ?? (self ? RATING_SCORE[self] : null);
  if (own === null && !peer) return { score: null, base: null, bonus: 0 };
  const base = own !== null && peer ? Math.round(own * 0.4 + RATING_SCORE[peer] * 0.6) : (own ?? RATING_SCORE[peer]);
  const ticks = (entry.indicators || []).filter(Boolean).length;
  const bonus = Math.min(12, ticks * 3) + (String(entry.evidence || '').trim().length >= 30 ? 4 : 0) + Math.min(9, completedTasks * 3);
  return { score: Math.min(100, base + bonus), base, bonus };
}

export function analyseSoft(soft = {}, tasks = []) {
  const done = {};
  for (const task of tasks || []) if (task.kind === 'soft' && task.status === 'completed') done[task.skill] = (done[task.skill] || 0) + 1;
  const items = SOFT_NAMES.map((name) => {
    const meta = SOFT_SKILLS[name];
    const entry = soft[name] || {};
    const { score, base, bonus } = softScore(entry, done[name] || 0);
    const self = clampRating(entry.self);
    const peer = clampRating(entry.peer);
    const ticks = (entry.indicators || []).filter(Boolean).length;
    const hasEvidence = String(entry.evidence || '').trim().length >= 30;
    const test = entry.test && Number.isFinite(Number(entry.test.score)) ? entry.test : null;
    const confidence = peer ? 'verified' : test ? (test.validity === 'low' ? 'self' : 'test') : (self && (hasEvidence || ticks >= 2)) ? 'evidence' : self ? 'self' : 'none';
    // Blind spot: own view (test level or self rating) at least 2 levels away from someone else's rating.
    const ownLevel = test ? Math.max(1, Math.min(5, Math.round(test.score / 20 + 0.4))) : self;
    const blindSpot = ownLevel && peer ? (ownLevel - peer >= 2 ? 'over' : peer - ownLevel >= 2 ? 'under' : null) : null;
    return {
      skill: name, vi: meta.vi, desc: meta.desc, score, base, bonus, self, peer,
      verifier: entry.verifier || 'peer', verifierName: entry.verifierName || '', evidence: entry.evidence || '',
      indicators: meta.indicators.map((text, i) => ({ ...text, checked: Boolean(entry.indicators?.[i]) })),
      tasks: meta.tasks.map(([en]) => en), completedTasks: done[name] || 0,
      test: test ? { score: test.score, sjt: test.sjt, freq: test.freq, validity: test.validity, at: test.at } : null,
      confidence, blindSpot, updatedAt: entry.updatedAt || null
    };
  });
  const scored = items.filter((x) => x.score !== null);
  return {
    items,
    average: average(scored.map((x) => x.score)),
    assessedCount: scored.length,
    verifiedCount: items.filter((x) => x.confidence === 'verified').length,
    testedCount: items.filter((x) => x.test).length,
    total: items.length
  };
}

// ───────────────────────── Progress and overall readiness ─────────────────────────
export function progressOf(tasks = []) {
  const total = tasks.length;
  const completed = tasks.filter((t) => t.status === 'completed').length;
  return { total, completed, percent: total ? Math.round((completed / total) * 100) : 0 };
}

export const READINESS_LEVELS = [
  { id: 'starting', min: 0, label: bi('Getting started', 'Mới khởi động') },
  { id: 'developing', min: 40, label: bi('Developing', 'Đang phát triển') },
  { id: 'almost', min: 60, label: bi('Almost ready', 'Gần sẵn sàng') },
  { id: 'ready', min: 80, label: bi('Ready to apply', 'Sẵn sàng ứng tuyển') }
];
export const levelOf = (score) => [...READINESS_LEVELS].reverse().find((l) => (score || 0) >= l.min);

// Six weighted dimensions. A dimension with no data yet is left out and the weights are re-normalised.
export function buildOverview({ profile = {}, analysis, soft, progress, marks = {}, lessonsTotal = 0 }) {
  const byKind = (kind) => average(analysis.skills.filter((s) => s.kind === kind).map((s) => s.current));
  const lessonsDone = Object.values(marks.lessons || {}).filter(Boolean).length;
  const lessonPct = lessonsTotal ? Math.round((lessonsDone / lessonsTotal) * 100) : 0;
  const quizzes = Object.values(marks.quiz || {}).filter((q) => Number.isFinite(q?.best));
  const quizPct = quizzes.length ? average(quizzes.map((q) => q.best)) : 0;
  const tested = analysis.skills.filter((s) => s.source === 'test').length;
  const filled = [['targetRole', 25], ['careerGoal', 20], ['jobDescription', 20], ['currentSkills', 15], ['interests', 10], ['targetHireDate', 10]]
    .reduce((sum, [key, w]) => sum + (String(profile[key] || '').trim() ? w : 0), 0);
  const dims = [
    { id: 'technical', weight: 30, score: byKind('technical'), label: bi('Technical', 'Chuyên môn'), hint: bi(`Skill test + practice evidence (${tested} skills tested)`, `Bài test kỹ năng + minh chứng thực hành (đã test ${tested} kỹ năng)`) },
    { id: 'soft', weight: 20, score: soft.average, label: bi('Soft skills', 'Kỹ năng mềm'), hint: bi(`${soft.assessedCount}/${soft.total} assessed, ${soft.verifiedCount} confirmed by others`, `Đã đánh giá ${soft.assessedCount}/${soft.total}, ${soft.verifiedCount} có người xác nhận`) },
    { id: 'english', weight: 10, score: byKind('english'), label: bi('English', 'Tiếng Anh'), hint: bi('Reading docs and writing at work', 'Đọc tài liệu và viết trong công việc') },
    { id: 'practice', weight: 15, score: Math.round(progress.percent * 0.6 + lessonPct * 0.25 + quizPct * 0.15), label: bi('Practice', 'Thực hành'), hint: bi(`${progress.completed}/${progress.total} tasks, ${lessonsDone}/${lessonsTotal} lessons, review quizzes ${quizPct}%`, `${progress.completed}/${progress.total} nhiệm vụ, ${lessonsDone}/${lessonsTotal} bài học, ôn tập ${quizPct}%`) },
    { id: 'career', weight: 15, score: byKind('career'), label: bi('CV & interview', 'CV & phỏng vấn'), hint: bi('CV, portfolio, interview practice', 'CV, portfolio, luyện phỏng vấn') },
    { id: 'direction', weight: 10, score: filled, label: bi('Direction', 'Định hướng'), hint: bi('How clear and specific your goal is', 'Mục tiêu rõ ràng và cụ thể tới đâu') }
  ];
  const used = dims.filter((d) => d.score !== null && d.score !== undefined);
  const weight = used.reduce((s, d) => s + d.weight, 0);
  const readiness = weight ? Math.round(used.reduce((s, d) => s + d.score * d.weight, 0) / weight) : 0;
  const weakest = [...used].sort((a, b) => a.score - b.score)[0]?.id || null;
  const strongest = [...used].sort((a, b) => b.score - a.score)[0]?.id || null;
  const missing = dims.filter((d) => d.score === null || d.score === undefined).map((d) => d.id);
  return { readiness, level: levelOf(readiness), dims, weakest, strongest, missing, lessonsDone, lessonsTotal };
}

// ───────────────────────── After the roadmap: next stage ─────────────────────────
const skillCard = (name) => ({ skill: name, vi: SKILLS[name]?.vi || name, desc: SKILLS[name]?.desc || bi(descOf(name), descOf(name)) });
export function nextSteps(profile, stage, percent) {
  const role = roleFor(profile);
  return {
    stage: normaliseStage(stage), role: role.title,
    core: role.core.map(skillCard), advanced: role.advanced.map(skillCard),
    projects: role.projects, certificates: role.certificates, communities: COMMUNITIES, ladder: CAREER_LADDER,
    unlocked: percent >= UNLOCK_PERCENT, unlockPercent: UNLOCK_PERCENT,
    unlockRule: bi(`Opens at ${UNLOCK_PERCENT}% of this roadmap.`, `Mở khi hoàn thành ${UNLOCK_PERCENT}% lộ trình.`)
  };
}

// ───────────────────────── Roadmap tasks ─────────────────────────
// ── Calendar helpers on YYYY-MM-DD keys (local calendar, never UTC) ──
export const DATE_KEY = /^\d{4}-\d{2}-\d{2}$/;
export function parseKey(key) {
  const [y, m, d] = String(key).split('-').map(Number);
  return new Date(y, m - 1, d);
}
export const addDays = (key, n) => { const d = parseKey(key); d.setDate(d.getDate() + n); return localDateKey(d); };
export const daysBetween = (fromKey, toKey) => Math.round((parseKey(toKey) - parseKey(fromKey)) / 86400000);
export const isDateKey = (value) => DATE_KEY.test(String(value || '')) && !Number.isNaN(parseKey(value).getTime());

export const MIN_PLAN_DAYS = 7;
export const MAX_PLAN_DAYS = 365;
export const DEFAULT_PLAN_DAYS = 30;
// The roadmap runs from today up to the day before the application date.
// Older profiles without a date keep their "number of months".
export function planDays(profile = {}, today = localDateKey()) {
  if (isDateKey(profile.targetHireDate)) {
    const diff = daysBetween(today, profile.targetHireDate);
    if (diff >= 1) return Math.min(MAX_PLAN_DAYS, diff);
  }
  const months = Number(profile.timelineMonths);
  return months >= 1 ? Math.min(6, Math.round(months)) * 30 : DEFAULT_PLAN_DAYS;
}

export function generateTasks(profile, gaps, { stage = 1, soft = {}, today = localDateKey() } = {}) {
  const totalDays = planDays(profile, today);
  const skills = gaps.length ? gaps.map((g) => g.skill) : requirementNames(profile, stage);
  const startDate = parseKey(today);
  // Soft skills with the lowest (or no) score are practised first.
  const softOrder = analyseSoft(soft, []).items.map((x, i) => ({ name: x.skill, score: x.score ?? -1, i }))
    .sort((a, b) => a.score - b.score || a.i - b.i).map((x) => x.name);
  const minutes = Math.max(10, Math.min(90, Math.round((Number(profile.dailyMinutes) || 45) * 0.65)));
  const tasks = [];
  let techIndex = 0;
  let softIndex = 0;
  for (let day = 1; day <= totalDays; day += 1) {
    const dueDate = new Date(startDate);
    dueDate.setDate(startDate.getDate() + day - 1);
    const base = { id: crypto.randomUUID(), dayNumber: day, weekNumber: Math.ceil(day / 7), monthNumber: Math.ceil(day / 30), dueDate: localDateKey(dueDate), durationMins: minutes, status: 'todo', startedAt: null, completedAt: null, stage: normaliseStage(stage) };
    if (day % SOFT_TASK_EVERY === 0 && totalDays >= SOFT_TASK_EVERY) {
      const name = softOrder[softIndex % softOrder.length];
      const list = SOFT_SKILLS[name].tasks;
      tasks.push({ ...base, kind: 'soft', skill: name, title: list[Math.floor(softIndex / softOrder.length) % list.length][0], description: SOFT_SKILLS[name].desc.en, durationMins: Math.min(minutes, 30) });
      softIndex += 1;
      continue;
    }
    const skill = skills[techIndex % skills.length];
    const variants = tasksOf(skill).length ? tasksOf(skill) : [`Practise one focused ${skill} concept`];
    const variant = variants[Math.floor(techIndex / skills.length) % variants.length];
    tasks.push({ ...base, kind: 'skill', skill, title: variant, description: gaps.find((g) => g.skill === skill)?.description || descOf(skill) });
    techIndex += 1;
  }
  return tasks;
}

export function buildPlan(profile, assessment = null, { stage = 1, soft = {}, today } = {}) {
  const analysis = analyseProfile(profile, assessment, [], stage);
  const tasks = generateTasks(profile, analysis.gaps, { stage, soft, today });
  return { analysis, tasks };
}

export { ROLES };

// ───────────────────────── Daily streak ("chuỗi lửa") ─────────────────────────
// A day counts when the student completes a task, a lesson, a quiz or a test, or studies with the AI.
export const STREAK_MILESTONES = [3, 7, 14, 30, 60, 100];
export function recordActivity(user, today = localDateKey(), kind = 'study') {
  if (!isDateKey(today)) return false;
  const activity = user.activity || { days: {}, best: 0 };
  activity.days = activity.days || {};
  const isNew = !activity.days[today];
  activity.days[today] = { ...(activity.days[today] || {}), [kind]: (activity.days[today]?.[kind] || 0) + 1 };
  // Keep about a year of history.
  const keys = Object.keys(activity.days).sort();
  for (const key of keys.slice(0, Math.max(0, keys.length - 400))) delete activity.days[key];
  activity.best = Math.max(activity.best || 0, streakOf(activity, today).current);
  user.activity = activity;
  return isNew;
}

export function streakOf(activity = {}, today = localDateKey()) {
  const days = activity?.days || {};
  const active = (key) => Boolean(days[key]);
  const doneToday = active(today);
  // The streak is still alive if yesterday was active and today is not over yet.
  let cursor = doneToday ? today : addDays(today, -1);
  let current = 0;
  while (active(cursor)) { current += 1; cursor = addDays(cursor, -1); }
  const week = Array.from({ length: 7 }, (_, i) => { const key = addDays(today, i - 6); return { date: key, active: active(key), today: key === today }; });
  const best = Math.max(activity?.best || 0, current);
  const next = STREAK_MILESTONES.find((m) => m > current) || null;
  return { current, best, doneToday, atRisk: !doneToday && current > 0, week, total: Object.keys(days).length, next };
}
