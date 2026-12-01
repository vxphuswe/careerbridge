import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { BookOpen, Bot, Check, CheckCircle2, ChevronDown, Clock3, Code2, ExternalLink, Eye, Lightbulb, ListChecks, PenLine, Play, RotateCcw, Search, Target, Trophy, Video } from 'lucide-react';
import { useAuth } from '../auth';
import { useLessons, usePlan } from '../hooks';
import { api, storage } from '../lib/api';
import { Card, CardHead, ErrorState, Page, PageHead, PageLoader } from '../components/ui';
import ChatPanel from '../components/Chat';
import QuizRunner, { QuizReview } from '../components/QuizRunner';
import { TimerModal } from '../components/tasks';
import { ScoreRing } from '../components/charts';
import { celebrate } from '../components/Celebration';
import Markdown from '../components/Markdown';
import { Bar, Collapse, EASE, spring } from '../lib/motion';
import { formatMinutes } from '../lib/format';
import { useLanguage } from '../i18n';

const LINK_ICON = { doc: BookOpen, google: Search, video: Video };

// Today's roadmap task, shown above the lesson it opened.
function TaskBanner({ task, onTimer, onComplete, busy }) {
  const { L, t, lang } = useLanguage();
  const done = task.status === 'completed';
  return <motion.div className={`task-banner ${done ? 'done' : ''}`} initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, ease: EASE }}>
    <span className="task-banner-icon">{done ? <CheckCircle2 size={20} /> : <Target size={20} />}</span>
    <div className="stack-sm">
      <span className="eyebrow">{L(`Nhiệm vụ ngày ${task.dayNumber}`, `Day ${task.dayNumber} task`)}</span>
      <b>{t(task.title)}</b>
      <span className="small muted">{t(task.skill)} · <Clock3 size={12} /> {formatMinutes(task.durationMins, lang)} · {L('Học bài bên dưới rồi làm nhiệm vụ.', 'Study the lesson below, then do the task.')}</span>
    </div>
    <div className="row wrap">
      {!done && <button type="button" className="btn btn-secondary btn-sm" onClick={onTimer}><Play size={14} /> {L('Đồng hồ tập trung', 'Focus timer')}</button>}
      {done ? <span className="badge badge-ok"><Check size={11} /> {L('Đã hoàn thành', 'Completed')}</span>
        : <button type="button" className="btn btn-primary btn-sm" disabled={busy} onClick={onComplete}><Check size={14} /> {L('Hoàn thành nhiệm vụ', 'Complete task')}</button>}
    </div>
  </motion.div>;
}

// The 20-question review at the end of a topic: one question per screen, then every answer explained.
function TopicReview({ topic, best, onSaved }) {
  const { L, t } = useLanguage();
  const [quiz, setQuiz] = useState(null);
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const start = async () => {
    setError(''); setResult(null); setBusy(true);
    try { setQuiz(await api(`/quiz/topic/${topic.id}`)); } catch (err) { setError(t(err.message)); } finally { setBusy(false); }
  };
  const submit = async (answers) => {
    setBusy(true);
    try {
      const d = await api(`/quiz/topic/${topic.id}`, { method: 'POST', body: { answers, ids: quiz.questions.map((q) => q.id) } });
      setResult(d); onSaved(d.state);
      if (d.percent >= 80) celebrate({ icon: d.percent === 100 ? '🏆' : '🌟', big: d.percent === 100, title: L(`${d.correct}/${d.total} câu đúng!`, `${d.correct}/${d.total} correct!`), text: d.percent === 100 ? L('Tuyệt đối! Bạn đã nắm chắc chủ đề này.', 'Perfect! You have mastered this topic.') : L('Rất tốt — bạn đã nắm chắc chủ đề này.', 'Great — you have got this topic.') });
    }
    catch (err) { setError(t(err.message)); } finally { setBusy(false); }
  };
  return <Card className="review-card">
    <CardHead icon={ListChecks} tone="wine" eyebrow={L('Ôn tập', 'Review')} title={L(`20 câu ôn lại: ${topic.titleVi}`, `20-question review: ${topic.titleEn}`)}
      sub={best ? L(`Điểm cao nhất ${best.best}% · đã làm ${best.attempts} lần. Đạt từ 80% là nắm chắc.`, `Best ${best.best}% · ${best.attempts} attempts. 80%+ means you have it.`) : L('Làm sau khi học xong các bài trong chủ đề. Mỗi lần câu hỏi được trộn ngẫu nhiên.', 'Take it after the lessons in this topic. Questions are shuffled each time.')}
      actions={best && <span className="badge badge-ok"><Trophy size={11} /> {best.best}%</span>} />
    {error && <p className="small wine-text">{error}</p>}
    {!quiz && <button type="button" className="btn btn-primary" disabled={busy} onClick={start}><Play size={15} /> {best ? L('Làm lại bài ôn tập', 'Retake the review') : L('Bắt đầu ôn tập', 'Start the review')}</button>}
    {quiz && !result && <QuizRunner questions={quiz.questions.map((q) => ({ ...q }))} onSubmit={submit} busy={busy} submitLabel={L('Nộp và xem đáp án', 'Submit and see answers')} />}
    {result && <div className="stack">
      <div className="review-score">
        <ScoreRing value={result.percent} size={78} stroke={8} />
        <div className="stack-sm"><b>{L(`Đúng ${result.correct}/${result.total} câu`, `${result.correct}/${result.total} correct`)}</b>
          <span className="small muted">{result.percent >= 80 ? L('Rất tốt! Chuyển sang chủ đề tiếp theo nhé.', 'Great! Move on to the next topic.') : result.percent >= 50 ? L('Khá ổn. Xem lại các câu sai bên dưới rồi làm lại sau 1–2 ngày.', 'Not bad. Review the mistakes below and retake in 1–2 days.') : L('Hãy đọc lại lý thuyết, hỏi AI phần chưa hiểu rồi làm lại.', 'Re-read the theory, ask the AI, then retake.')}</span></div>
        <button type="button" className="btn btn-secondary btn-sm" onClick={start}><RotateCcw size={14} /> {L('Làm lại', 'Retake')}</button>
      </div>
      <QuizReview questions={quiz.questions} result={result} />
    </div>}
  </Card>;
}

function Lesson({ lesson, done, onDone, onAsk, index, focus }) {
  const { L, lang } = useLanguage();
  const ref = useRef(null);
  const [open, setOpen] = useState(focus || (index === 0 && !done));
  useEffect(() => { if (focus) { setOpen(true); setTimeout(() => ref.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 250); } }, [focus]);
  const [shown, setShown] = useState(1);
  const [hint, setHint] = useState(false);
  const [checks, setChecks] = useState({});
  const ready = lesson.check.every((c) => checks[c]);
  return <motion.div ref={ref} className={`lesson ${done ? 'done' : ''} ${open ? 'open' : ''} ${focus ? 'focus' : ''}`} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.04, duration: 0.3, ease: EASE }}>
    <button type="button" className="lesson-head" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
      <span className="lesson-badge">{done ? <Check size={15} strokeWidth={3} /> : index + 1}</span>
      <b>{lesson.title}</b>
      <small className="muted">{formatMinutes(lesson.minutes, lang)}</small>
      <ChevronDown size={16} className={`chev ${open ? 'open' : ''}`} />
    </button>
    <Collapse open={open}>
      <div className="lesson-body">
        <section><h4><BookOpen size={14} /> {L('1. Lý thuyết', '1. Theory')}</h4><ul className="theory">{lesson.theory.map((x) => <li key={x}>{x}</li>)}</ul></section>
        <section><h4><Code2 size={14} /> {L('Ví dụ', 'Example')}</h4><Markdown text={`\`\`\`\n${lesson.code}\n\`\`\``} /></section>
        {lesson.links?.length > 0 && <section><h4><ExternalLink size={14} /> {L('Tài liệu, Google & video', 'Docs, Google & video')}</h4>
          <div className="lesson-links">{lesson.links.map((l) => { const Icon = LINK_ICON[l.kind] || ExternalLink; return <a key={l.url} href={l.url} target="_blank" rel="noreferrer" className={`lesson-link ${l.kind}`}><Icon size={15} /><span>{l.title}</span><ExternalLink size={12} className="muted" /></a>; })}</div>
        </section>}
        <section><h4><PenLine size={14} /> {L('2. Bài tập — làm từng bước', '2. Exercise — step by step')}</h4>
          <ol className="steps">{lesson.steps.slice(0, shown).map((x, i) => <motion.li key={x} initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.25 }}><i>{i + 1}</i><span>{x}</span></motion.li>)}</ol>
          <div className="row wrap">
            {shown < lesson.steps.length && <button type="button" className="btn btn-secondary btn-sm" onClick={() => setShown((n) => n + 1)}><Eye size={14} /> {L(`Bước tiếp (${shown}/${lesson.steps.length})`, `Next step (${shown}/${lesson.steps.length})`)}</button>}
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setHint((v) => !v)}><Lightbulb size={14} /> {L('Mình bị kẹt', 'I am stuck')}</button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => onAsk(L(`Hướng dẫn mình bài "${lesson.title}", mình đang ở bước ${shown}: ${lesson.steps[shown - 1]}`, `Guide me through "${lesson.title}". I am on step ${shown}: ${lesson.steps[shown - 1]}`))}><Bot size={14} /> {L('Hỏi AI', 'Ask AI')}</button>
          </div>
          <Collapse open={hint}><div className="callout warn" style={{ marginTop: 10 }}><Lightbulb size={15} /><span className="small">{lesson.hint}</span></div></Collapse>
        </section>
        <section><h4><ListChecks size={14} /> {L('3. Tự kiểm tra', '3. Self-check')}</h4>
          <div className="checks">{lesson.check.map((c) => <label key={c} className={`check ${checks[c] || done ? 'on' : ''}`}><input type="checkbox" checked={Boolean(checks[c] || done)} disabled={done} onChange={() => setChecks((p) => ({ ...p, [c]: !p[c] }))} /><span>{c}</span></label>)}</div>
          <div className="row wrap" style={{ marginTop: 10 }}>
            {done ? <button type="button" className="btn btn-ghost btn-sm" onClick={() => onDone(false)}>{L('Đánh dấu chưa xong', 'Mark as not done')}</button>
              : <button type="button" className="btn btn-primary btn-sm" disabled={!ready} onClick={() => onDone(true)}><Check size={14} /> {L('Hoàn thành bài học', 'Complete lesson')}</button>}
            {!done && !ready && <span className="tiny muted">{L('Tick hết các ý để hoàn thành.', 'Tick every item to complete.')}</span>}
          </div>
        </section>
      </div>
    </Collapse>
  </motion.div>;
}

export default function LessonsPage() {
  const { plan, setPlan, loading, error, refresh } = usePlan();
  const { topics, error: lessonError } = useLessons();
  const { user } = useAuth();
  const { L, lang, t } = useLanguage();
  const [params, setParams] = useSearchParams();
  const [topicId, setTopicIdState] = useState(params.get('topic'));
  const focusLesson = params.get('lesson');
  const taskId = params.get('task');
  const [ask, setAsk] = useState(null);
  const [timerTask, setTimerTask] = useState(null);
  const [taskBusy, setTaskBusy] = useState(false);
  const setTopicId = (id) => { setTopicIdState(id); setParams({ topic: id }, { replace: true }); };
  useEffect(() => { const p = params.get('topic'); if (p) setTopicIdState(p); }, [params]);
  const done = plan?.marks?.lessons || {};
  const skills = plan?.analysis?.skills || [];
  const gapOf = (tp) => skills.filter((s) => new RegExp(tp.match, 'i').test(s.skill)).reduce((m, s) => Math.max(m, s.gap), 0);
  const ordered = useMemo(() => (topics ? [...topics].sort((a, b) => gapOf(b) - gapOf(a)) : []), [topics, plan]); // eslint-disable-line react-hooks/exhaustive-deps

  // One-time move of lesson ticks saved by older versions in this browser.
  useEffect(() => {
    if (!plan) return;
    const key = `careerbridge_lessons_${user?.id || 'guest'}`;
    const old = storage.json(key, null);
    if (!old) return;
    storage.remove(key);
    const items = Object.entries(old).filter(([, v]) => v).map(([id]) => ({ id, done: true }));
    if (items.length) api('/plan/marks', { method: 'POST', body: { kind: 'lesson', items } }).then((d) => setPlan(d.state)).catch(() => {});
  }, [Boolean(plan), user?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (loading || (!topics && !lessonError)) return <PageLoader />;
  if (error || lessonError || !plan) return <ErrorState message={error || lessonError} onRetry={() => refresh().catch(() => {})} />;
  const topic = ordered.find((x) => x.id === topicId) || ordered[0];
  const total = topics.reduce((n, tp) => n + tp.lessons.length, 0);
  const finished = topics.reduce((n, tp) => n + tp.lessons.filter((l) => done[l.id]).length, 0);
  const title = (tp) => (lang === 'vi' ? tp.title : tp.titleEn || tp.title);
  const task = taskId ? plan.tasks.find((x) => x.id === taskId) : null;
  const completeTask = async () => {
    setTaskBusy(true);
    try {
      const d = await api(`/plan/tasks/${task.id}/complete`, { method: 'PATCH' }); setPlan(d.state);
      celebrate({ icon: '✅', title: L('Xong nhiệm vụ hôm nay!', 'Today\'s task is done!'), text: L('+4 điểm minh chứng cho kỹ năng này.', '+4 evidence points for this skill.') });
    } catch { /* keep the button */ } finally { setTaskBusy(false); }
  };
  const mark = async (id, value) => {
    setPlan({ ...plan, marks: { ...plan.marks, lessons: { ...done, [id]: value } } });
    try { const d = await api('/plan/marks', { method: 'POST', body: { kind: 'lesson', id, done: value } }); setPlan(d.state); } catch { /* optimistic */ }
  };
  return <Page>
    <PageHead icon={BookOpen} eyebrow={L('Bài học', 'Lessons')} title={L('Học xong là làm được', 'Learn it, then do it')}
      lead={L('Mỗi bài có lý thuyết ngắn, ví dụ, bài tập chia bước và phần tự kiểm tra. Chủ đề liên quan tới kỹ năng còn thiếu được xếp lên đầu.', 'Each lesson has short theory, an example, a step-by-step exercise and a self-check. Topics linked to your gaps come first.')}
      actions={<div style={{ minWidth: 170 }}><div className="small muted num" style={{ textAlign: 'right', marginBottom: 4 }}>{finished}/{total} {L('bài', 'lessons')}</div><Bar percent={(finished / total) * 100} /></div>} />
    {lang === 'en' && <p className="tiny muted">Lesson content is written in Vietnamese; the AI can explain any part in English.</p>}
    {task && <TaskBanner task={task} busy={taskBusy} onTimer={() => setTimerTask(task)} onComplete={completeTask} />}
    <div className="lessons-layout">
      <nav className="topics" aria-label={L('Chủ đề', 'Topics')}>
        {ordered.map((tp) => { const n = tp.lessons.filter((l) => done[l.id]).length; const gap = gapOf(tp); const on = tp.id === topic.id;
          return <button key={tp.id} type="button" className={`topic ${on ? 'on' : ''}`} onClick={() => setTopicId(tp.id)}>
            {on && <motion.span layoutId="topic-on" className="topic-on" transition={spring} />}
            <b>{title(tp)}</b>
            <small className="muted">{n}/{tp.lessons.length} {L('bài', 'lessons')}{gap > 0 ? ` · ${L('liên quan kỹ năng thiếu', 'linked to a gap')}` : ''}</small>
            <span className="topic-bar"><i style={{ width: `${(n / tp.lessons.length) * 100}%` }} /></span>
          </button>; })}
      </nav>
      <div className="stack">
        <Card key={topic.id}>
          <CardHead icon={BookOpen} eyebrow={L('Chủ đề', 'Topic')} title={title(topic)} />
          <div className="lessons">{topic.lessons.map((l, i) => <Lesson key={l.id} lesson={l} index={i} focus={focusLesson === l.id} done={Boolean(done[l.id])} onDone={(v) => mark(l.id, v)} onAsk={(q) => { setAsk({ text: q, n: Date.now() }); setTimeout(() => document.querySelector('.chat.embedded')?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 60); }} />)}</div>
        </Card>
        <TopicReview key={`review-${topic.id}`} topic={{ id: topic.id, titleVi: topic.title, titleEn: topic.titleEn || topic.title }} best={plan.marks?.quiz?.[topic.id]} onSaved={setPlan} />
        <Card>
          <CardHead icon={Bot} tone="wine" eyebrow="AI Coach" title={L(`Hỏi về: ${title(topic)}`, `Ask about: ${title(topic)}`)} />
          <ChatPanel variant="embedded" topic={title(topic)} ask={ask} key={topic.id} />
        </Card>
      </div>
    </div>
    <TimerModal task={timerTask} onClose={() => setTimerTask(null)} />
  </Page>;
}
