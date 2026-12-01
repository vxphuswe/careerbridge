import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Check, CheckCircle2, CircleHelp, FastForward, XCircle } from 'lucide-react';
import { useLanguage } from '../i18n';
import { EASE } from '../lib/motion';

const DIFF = { 1: ['Dễ', 'Easy'], 2: ['Vừa', 'Medium'], 3: ['Khó', 'Hard'] };

// One question per screen, keyboard friendly (1–5 to choose, ←/→ to move), auto-advances after a pick.
// questions: [{ id, q, options: [{ id, text }], d?, chip?, section? }]
// initialAnswers / initialIndex resume a test that was left half-way; onProgress is called after
// every change so the caller can save it. onSkipRest grades only what has been answered so far.
export default function QuizRunner({ questions, onSubmit, busy = false, submitLabel, allowSkip = false, initialAnswers = null, initialIndex = 0, onProgress = null, onSkipRest = null }) {
  const { L } = useLanguage();
  const [index, setIndex] = useState(() => Math.min(Math.max(0, initialIndex || 0), Math.max(0, questions.length - 1)));
  const [answers, setAnswers] = useState(() => initialAnswers || {});
  const [confirmSkip, setConfirmSkip] = useState(false);
  useEffect(() => { onProgress?.(answers, index); }, [answers, index]); // eslint-disable-line react-hooks/exhaustive-deps
  const q = questions[index];
  const answered = Object.keys(answers).length;
  const last = index === questions.length - 1;
  const allDone = answered >= questions.length;

  const choose = (optionId) => {
    setAnswers((a) => ({ ...a, [q.id]: optionId }));
    if (!last) setTimeout(() => setIndex((i) => Math.min(questions.length - 1, i + 1)), 220);
  };
  useEffect(() => {
    const onKey = (e) => {
      if (['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) return;
      const n = Number(e.key);
      if (n >= 1 && n <= (q?.options.length || 0)) choose(q.options[n - 1].id);
      if (e.key === 'ArrowRight' && answers[q?.id] && !last) setIndex((i) => i + 1);
      if (e.key === 'ArrowLeft' && index > 0) setIndex((i) => i - 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }); // eslint-disable-line react-hooks/exhaustive-deps
  const section = q?.section;
  const sectionStart = useMemo(() => questions.findIndex((x) => x.section === section), [questions, section]);
  if (!q) return null;

  return <div className="quiz">
    <div className="quiz-top">
      <div className="row between wrap">
        <span className="small strong">{L(`Câu ${index + 1}/${questions.length}`, `Question ${index + 1} of ${questions.length}`)}</span>
        <span className="row" style={{ gap: 6 }}>
          {q.chip && <span className="badge badge-soft">{q.chip}</span>}
          {q.d && <span className={`badge diff-${q.d}`}>{L(...DIFF[q.d])}</span>}
        </span>
      </div>
      <div className="quiz-progress" aria-hidden="true">{questions.map((x, i) => <i key={x.id} className={`${answers[x.id] ? 'done' : ''} ${i === index ? 'now' : ''}`} onClick={() => setIndex(i)} />)}</div>
    </div>
    {section && index === sectionStart && <div className="quiz-section">{section}</div>}
    <AnimatePresence mode="wait" initial={false}>
      <motion.div key={q.id} className="quiz-q" initial={{ opacity: 0, x: 18 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -18 }} transition={{ duration: 0.22, ease: EASE }}>
        <h3>{q.q}</h3>
        <div className="quiz-options" role="radiogroup" aria-label={q.q}>
          {q.options.map((o, i) => {
            const on = answers[q.id] === o.id;
            const idk = o.id === 'idk';
            return <button key={o.id} type="button" role="radio" aria-checked={on} className={`quiz-option ${on ? 'on' : ''} ${idk ? 'idk' : ''}`} onClick={() => choose(o.id)}>
              <span className="quiz-key">{idk ? <CircleHelp size={14} /> : on ? <Check size={14} strokeWidth={3} /> : i + 1}</span>
              <span>{o.text}</span>
            </button>;
          })}
        </div>
      </motion.div>
    </AnimatePresence>
    {onSkipRest && !allDone && <div className="quiz-skip">
      {confirmSkip ? <div className="quiz-skip-confirm">
        <span className="small">{answered >= 1 ? L(`Chấm điểm dựa trên ${answered} câu đã trả lời? Kỹ năng chưa có câu trả lời nào sẽ giữ mức cũ. Càng ít câu thì kết quả càng mang tính ước lượng.`, `Score the ${answered} answers so far? Skills with no answers keep their previous level. Fewer answers means a rougher estimate.`) : L('Trả lời ít nhất 1 câu để có thể chấm điểm.', 'Answer at least one question first.')}</span>
        <div className="row"><button type="button" className="btn btn-ghost btn-sm" onClick={() => setConfirmSkip(false)}>{L('Làm tiếp', 'Keep going')}</button>
          <button type="button" className="btn btn-secondary btn-sm" disabled={busy || answered < 1} onClick={() => onSkipRest(answers)}><FastForward size={14} /> {L('Bỏ qua & chấm điểm', 'Skip & score')}</button></div>
      </div> : <button type="button" className="btn btn-ghost btn-sm" onClick={() => setConfirmSkip(true)}><FastForward size={14} /> {L('Bỏ qua phần còn lại', 'Skip the rest')}</button>}
    </div>}
    <div className="quiz-nav">
      <button type="button" className="btn btn-ghost" disabled={index === 0} onClick={() => setIndex((i) => i - 1)}><ArrowLeft size={15} /> {L('Câu trước', 'Back')}</button>
      <span className="tiny muted num">{L(`Đã trả lời ${answered}/${questions.length}`, `${answered}/${questions.length} answered`)}</span>
      {last || allDone
        ? <button type="button" className="btn btn-primary" disabled={busy || (!allDone && !allowSkip)} onClick={() => onSubmit(answers)}>{busy ? L('Đang chấm…', 'Scoring…') : submitLabel || L('Nộp bài', 'Submit')} <Check size={15} /></button>
        : <button type="button" className="btn btn-secondary" disabled={!answers[q.id] && !allowSkip} onClick={() => setIndex((i) => i + 1)}>{L('Câu tiếp', 'Next')} <ArrowRight size={15} /></button>}
    </div>
  </div>;
}

/** After a review quiz: every question with the right answer and a one-line explanation. */
export function QuizReview({ questions, result }) {
  const { L } = useLanguage();
  const byId = Object.fromEntries(result.review.map((r) => [r.id, r]));
  return <ol className="quiz-review">
    {questions.map((q) => { const r = byId[q.id]; if (!r) return null;
      const chosen = q.options.find((o) => o.id === r.chosen);
      return <li key={q.id} className={r.ok ? 'ok' : 'bad'}>
        <span className="quiz-review-icon">{r.ok ? <CheckCircle2 size={16} /> : <XCircle size={16} />}</span>
        <div>
          <b>{q.q}</b>
          {!r.ok && <span className="small muted">{L('Bạn chọn', 'You chose')}: {chosen?.text || L('(bỏ trống)', '(blank)')}</span>}
          <span className="small"><b className="ok-text">{L('Đáp án', 'Answer')}:</b> {r.answerText}</span>
          <span className="small muted">{r.explain}</span>
        </div>
      </li>; })}
  </ol>;
}
