// Tests that replace self-rating, and the 20-question review at the end of each lesson topic.
// Answer keys never leave the server before grading: every option gets an opaque id derived
// from an HMAC of (question id, original option index), so the grader can recompute it while
// the browser cannot tell which id is correct.
import crypto from 'node:crypto';
import { REVIEW_SIZE, TECH_BY_ID, TOPIC_QUESTIONS, questionsForSkill } from './content/quiz_tech.js';
import { FREQ_OPTIONS, SOFT_ITEMS, SOFT_ITEM_BY_ID, VALIDITY_ITEMS } from './content/quiz_soft.js';
import { SOFT_NAMES } from './catalog.js';

const KEY = () => process.env.JWT_SECRET || 'careerbridge-quiz-key';
const token = (qid, index) => crypto.createHmac('sha256', KEY()).update(`${qid}:${index}`).digest('base64url').slice(0, 10);
export const IDK = 'idk';
export const MIN_QUESTIONS = 3;
export const PER_SKILL = 5;
const WEIGHT = { 1: 1, 2: 1.5, 3: 2 };

function shuffle(list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i -= 1) { const j = crypto.randomInt(i + 1); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
const publicQuestion = (q, dontKnow = false) => ({
  id: q.id, d: q.d, q: q.q,
  options: [...shuffle(q.options.map((text, i) => ({ id: token(q.id, i), text }))), ...(dontKnow ? [{ id: IDK, text: 'Mình chưa biết câu này' }] : [])]
});

// ───────────────────────── Technical skill test ─────────────────────────
// Up to 5 questions per skill, mixing difficulties, never reusing a question across skills.
function pickFor(skill, used) {
  const pool = shuffle(questionsForSkill(skill).filter((q) => !used.has(q.id)));
  if (pool.length < MIN_QUESTIONS) return [];
  const chosen = [];
  for (const d of [1, 2, 3]) { const q = pool.find((x) => x.d === d && !chosen.includes(x)); if (q) chosen.push(q); }
  for (const q of pool) { if (chosen.length >= PER_SKILL) break; if (!chosen.includes(q)) chosen.push(q); }
  chosen.forEach((q) => used.add(q.id));
  return chosen.sort((a, b) => a.d - b.d);
}

export function buildTechTest(skillNames) {
  const used = new Set();
  const skills = [];
  const untested = [];
  for (const skill of skillNames) {
    const qs = pickFor(skill, used);
    if (qs.length) skills.push({ skill, questions: qs.map((q) => publicQuestion(q, true)) });
    else untested.push(skill);
  }
  return { skills, untested, perSkill: PER_SKILL, total: skills.reduce((n, s) => n + s.questions.length, 0) };
}

export const levelFromScore = (score) => (score >= 83 ? 5 : score >= 65 ? 4 : score >= 45 ? 3 : score >= 25 ? 2 : 1);

// Formula scoring: right +w, wrong −w/3 (the expected gain from guessing among 4 options is 0),
// "I don't know" 0. This rewards honesty and keeps lucky guesses from inflating the level.
// partial = the student stopped early ("skip the rest"): each skill is scored only on the
// questions actually answered ("I don't know" counts as answered); skills with no
// answers keep their previous level. A skill needs at least one answer to be scored.
export function gradeTech({ answers = {}, plan = {}, partial = false }, allowedSkills) {
  const allowed = new Set(allowedSkills);
  const results = [];
  for (const [skill, ids] of Object.entries(plan || {})) {
    if (!allowed.has(skill) || !Array.isArray(ids)) continue;
    const all = [...new Set(ids)].slice(0, 8).map((id) => TECH_BY_ID.get(String(id))).filter((q) => q && q.skills.includes(skill));
    const qs = partial ? all.filter((q) => typeof answers[q.id] === 'string' && answers[q.id]) : all;
    if (qs.length < (partial ? 1 : MIN_QUESTIONS)) continue;
    let raw = 0; let max = 0; let correct = 0; let wrong = 0; let unknown = 0;
    for (const q of qs) {
      const w = WEIGHT[q.d] || 1;
      max += w;
      const chosen = answers[q.id];
      if (chosen === token(q.id, q.answer)) { raw += w; correct += 1; } else if (!chosen || chosen === IDK) unknown += 1; else { raw -= w / 3; wrong += 1; }
    }
    const percent = Math.max(0, raw) / max;
    const score = Math.round(10 + 85 * percent);
    results.push({ skill, score, level: levelFromScore(score), correct, wrong, unknown, total: qs.length, asked: all.length, partial: partial && qs.length < all.length, at: new Date().toISOString() });
  }
  return results;
}

// ───────────────────────── Topic review (20 questions) ─────────────────────────
export function buildTopicQuiz(topicId) {
  const list = TOPIC_QUESTIONS[topicId];
  if (!list) return null;
  // Easy questions first, then harder ones, drawn at random from the topic bank.
  const picked = shuffle(list).slice(0, REVIEW_SIZE).sort((a, b) => a.d - b.d);
  return { topic: topicId, questions: picked.map((q) => publicQuestion(q)) };
}

export function gradeTopic(topicId, answers = {}, ids = null) {
  const bank = TOPIC_QUESTIONS[topicId];
  if (!bank) return null;
  const asked = Array.isArray(ids) ? new Set(ids.map(String)) : new Set(Object.keys(answers || {}));
  const list = bank.filter((q) => asked.has(q.id)).slice(0, REVIEW_SIZE);
  if (!list.length) return null;
  const review = list.map((q) => {
    const right = token(q.id, q.answer);
    const chosen = typeof answers[q.id] === 'string' ? answers[q.id] : null;
    return { id: q.id, correctId: right, chosen, ok: chosen === right, explain: q.explain, answerText: q.options[q.answer] };
  });
  const correct = review.filter((r) => r.ok).length;
  return { topic: topicId, correct, total: list.length, percent: Math.round((correct / list.length) * 100), review };
}

// ───────────────────────── Soft-skill test ─────────────────────────
export function buildSoftTest() {
  // Scenarios are mixed across skills so a pattern is hard to spot; behaviour items follow.
  const sjt = shuffle(SOFT_ITEMS.filter((x) => x.kind === 'sjt')).map((x) => ({ id: x.id, kind: 'sjt', skill: x.skill, q: x.q, options: shuffle(x.options.map((o, i) => ({ id: token(x.id, i), text: o.text }))) }));
  const freq = shuffle(SOFT_ITEMS.filter((x) => x.kind === 'freq')).map((x) => ({ id: x.id, kind: 'freq', skill: x.skill, q: x.q, options: FREQ_OPTIONS.map((text, i) => ({ id: String(i), text })) }));
  const validity = VALIDITY_ITEMS.map((x) => ({ id: x.id, kind: 'validity', q: x.q, options: [{ id: 'yes', text: 'Đúng với tôi' }, { id: 'no', text: 'Không hoàn toàn đúng' }] }));
  // Validity items are placed among the behaviour items, not at the very end.
  const tail = [...freq];
  validity.forEach((v, i) => tail.splice(Math.min(tail.length, 4 + i * 5), 0, v));
  return { items: [...sjt, ...tail], total: sjt.length + tail.length };
}

export function gradeSoft(answers = {}, { partial = false } = {}) {
  const per = Object.fromEntries(SOFT_NAMES.map((n) => [n, { sjt: 0, sjtMax: 0, freq: 0, freqMax: 0, answered: 0 }]));
  for (const item of SOFT_ITEMS) {
    const bucket = per[item.skill];
    const chosen = answers[item.id];
    if (item.kind === 'sjt') {
      const idx = item.options.findIndex((_, i) => token(item.id, i) === chosen);
      if (idx >= 0) { bucket.sjt += item.options[idx].score; bucket.answered += 1; bucket.sjtMax += 3; } else if (!partial) bucket.sjtMax += 3;
    } else {
      const n = Number(chosen);
      if (chosen !== undefined && chosen !== null && chosen !== '' && Number.isInteger(n) && n >= 0 && n <= 3) { bucket.freq += n; bucket.answered += 1; bucket.freqMax += 3; } else if (!partial) bucket.freqMax += 3;
    }
  }
  const agreed = VALIDITY_ITEMS.filter((v) => answers[v.id] === 'yes').length;
  const validity = agreed >= 2 ? 'low' : 'ok';
  const results = [];
  for (const [skill, b] of Object.entries(per)) {
    if (b.answered < (partial ? 1 : 3)) continue; // not enough answers to say anything about this skill
    const sjt = b.sjtMax ? b.sjt / b.sjtMax : 0;
    const freq = b.freqMax ? b.freq / b.freqMax : 0;
    // After "skip the rest" a skill may only have one kind of answer: use what there is.
    const wS = b.sjtMax ? 0.65 : 0; const wF = b.freqMax ? 0.35 : 0;
    let score = Math.round((100 * (wS * sjt + wF * freq)) / (wS + wF || 1));
    if (validity === 'low') score = Math.max(0, score - 8);
    results.push({ skill, score, sjt: Math.round(sjt * 100), freq: Math.round(freq * 100), validity, answered: b.answered, at: new Date().toISOString() });
  }
  return { results, validity };
}

export const SOFT_ITEM_IDS = new Set([...SOFT_ITEM_BY_ID.keys(), ...VALIDITY_ITEMS.map((v) => v.id)]);
