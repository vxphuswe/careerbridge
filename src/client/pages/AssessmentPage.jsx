import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Check, ClipboardList, Clock3, HeartHandshake, Info, PlayCircle, RotateCcw, ShieldCheck, Target } from 'lucide-react';
import { api, storage } from '../lib/api';
import { usePlan } from '../hooks';
import { useAuth } from '../auth';
import { Card, CardHead, Notice, RatingScale, Skeleton } from '../components/ui';
import { RadarChart, levelColor } from '../components/charts';
import QuizRunner from '../components/QuizRunner';
import { Brand } from '../components/Layout';
import { Stepper } from './OnboardingPage';
import { Bar, CountUp, EASE } from '../lib/motion';
import { RATING_LABELS } from '../lib/skillModel';
import { LanguageSwitch, useLanguage } from '../i18n';
import { celebrate } from '../components/Celebration';

const levelName = (score, L) => L(...RATING_LABELS[(score >= 83 ? 5 : score >= 65 ? 4 : score >= 45 ? 3 : score >= 25 ? 2 : 1) - 1]);
const PARTS = ['tech', 'soft'];
const KEEP_DAYS = 14;

// A half-finished test is saved in the browser (questions, answers, current question), so
// leaving the page and coming back continues where the student stopped.
function useSavedTests(userId, roleKey) {
  const key = (part) => `careerbridge_test_${userId}_${part}`;
  const load = (part) => {
    const saved = storage.json(key(part), null);
    if (!saved?.test || saved.role !== roleKey || Date.now() - (saved.savedAt || 0) > KEEP_DAYS * 86400000) return null;
    return saved;
  };
  const save = (part, data) => storage.set(key(part), JSON.stringify({ ...data, role: roleKey, savedAt: Date.now() }));
  const clear = (part) => storage.remove(key(part));
  return { load, save, clear };
}

function TechResults({ results, untested, analysis, onSaveSelf, L, t }) {
  const [ratings, setRatings] = useState({});
  const [busy, setBusy] = useState(false);
  const avg = Math.round(results.reduce((s, r) => s + r.score, 0) / Math.max(1, results.length));
  const skills = analysis?.skills || [];
  const skipped = skills.filter((s) => !results.some((r) => r.skill === s.skill) && !untested.includes(s.skill));
  const saveSelf = async () => { setBusy(true); try { await onSaveSelf(ratings); } finally { setBusy(false); } };
  return <div className="stack">
    <Card>
      <CardHead icon={ClipboardList} tone="wine" eyebrow={L('Kết quả phần 1', 'Part 1 results')} title={L('Kỹ năng chuyên môn', 'Technical skills')} sub={L('Điểm từ 10 đến 95; hoàn thành nhiệm vụ cộng thêm tới 20 điểm minh chứng. Mục tiêu 80.', 'Scores run from 10 to 95; tasks add up to 20 evidence points. Target 80.')} />
      <div className="grid g-side">
        <div className="stack-sm">
          <div className="result-hero"><b className="num"><CountUp value={avg} /></b><span>/100 · {levelName(avg, L)}</span></div>
          {skills.length >= 3 && <RadarChart axes={skills.map((s) => s.skill)} values={skills.map((s) => s.current)} targets={skills.map(() => 80)} size="sm" />}
        </div>
        <div className="result-list">{results.map((r, i) => <motion.div key={r.skill} className="result-row" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05, ease: EASE }}>
          <div className="row between"><b>{t(r.skill)}</b><span className="num strong" style={{ color: levelColor(r.score) }}>{r.score}</span></div>
          <Bar percent={r.score} color={levelColor(r.score)} />
          <small className="muted">{L(`Đúng ${r.correct}/${r.total} · sai ${r.wrong} · chưa biết ${r.unknown}${r.partial ? ` · làm ${r.total}/${r.asked} câu` : ''} · ${levelName(r.score, L)}`, `${r.correct}/${r.total} right · ${r.wrong} wrong · ${r.unknown} unknown${r.partial ? ` · ${r.total}/${r.asked} answered` : ''} · ${levelName(r.score, L)}`)}</small>
        </motion.div>)}
          {skipped.length > 0 && <div className="callout info"><Info size={15} /><span className="small">{L(`Chưa đủ câu trả lời để chấm: ${skipped.map((s) => t(s.skill)).join(', ')}. Các kỹ năng này giữ mức ước tính — làm lại phần 1 bất cứ lúc nào.`, `Not enough answers to score: ${skipped.map((s) => s.skill).join(', ')}. They keep their estimate — retake part 1 any time.`)}</span></div>}
        </div>
      </div>
    </Card>
    {untested.length > 0 && <Card>
      <CardHead icon={Target} eyebrow={L('Còn lại', 'Remaining')} title={L('Tự chấm nhanh các kỹ năng chưa có bài test', 'Quick self-rating for untested skills')} />
      <div className="rate-list">{untested.map((skill) => <div key={skill} className="rate-row"><div><b>{t(skill)}</b></div><RatingScale name={t(skill)} value={ratings[skill]} onChange={(v) => setRatings((r) => ({ ...r, [skill]: v }))} /></div>)}</div>
      <div className="row" style={{ marginTop: 12 }}><button type="button" className="btn btn-secondary" disabled={busy || !Object.keys(ratings).length} onClick={saveSelf}>{L('Lưu tự chấm', 'Save ratings')}</button></div>
    </Card>}
  </div>;
}

function SoftResults({ data, L, lang, soft }) {
  const names = Object.fromEntries((soft?.items || []).map((s) => [s.skill, lang === 'vi' ? s.vi : s.skill]));
  return <Card>
    <CardHead icon={HeartHandshake} tone="ok" eyebrow={L('Kết quả phần 2', 'Part 2 results')} title={L('Kỹ năng mềm', 'Soft skills')} sub={L('65% tình huống + 35% hành vi thực tế trong 3 tháng qua. Nhờ bạn cùng nhóm hoặc giảng viên xác nhận để điểm tin cậy hơn.', '65% scenarios + 35% real behaviour. Ask a teammate or lecturer to confirm for a more reliable score.')} />
    {data.validity === 'low' && <Notice type="info">{L('Một số câu trả lời có vẻ "quá hoàn hảo", nên kết quả được giảm nhẹ và đánh dấu kém tin cậy. Hãy nhờ người khác xác nhận ở trang Kỹ năng.', 'Some answers look "too perfect", so the result was lowered slightly and marked less reliable.')}</Notice>}
    <div className="result-list two">{data.results.map((r, i) => <motion.div key={r.skill} className="result-row" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04, ease: EASE }}>
      <div className="row between"><b>{names[r.skill] || r.skill}</b><span className="num strong" style={{ color: levelColor(r.score) }}>{r.score}</span></div>
      <Bar percent={r.score} color={levelColor(r.score)} />
      <small className="muted">{L(`Tình huống ${r.sjt}% · Hành vi ${r.freq}% · ${r.answered} câu`, `Scenarios ${r.sjt}% · Behaviour ${r.freq}% · ${r.answered} answers`)}</small>
    </motion.div>)}</div>
    {data.results.length < 8 && <p className="small muted" style={{ marginTop: 10 }}>{L(`${8 - data.results.length} kỹ năng chưa đủ câu trả lời nên giữ kết quả cũ.`, `${8 - data.results.length} skills had too few answers and keep their previous result.`)}</p>}
  </Card>;
}

// One card per part, with its own status: not started, in progress (resume), done (retake).
function PartCard({ part, index, test, saved, done, summary, onStart, onRestart, L }) {
  const tech = part === 'tech';
  const total = tech ? test?.total : test?.total;
  const answered = saved ? Object.keys(saved.answers || {}).length : 0;
  const minutes = total ? Math.max(5, Math.round(total * (tech ? 0.35 : 0.2))) : null;
  const status = saved && answered > 0 ? 'progress' : done ? 'done' : 'new';
  return <motion.div className={`part-card ${status}`} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.08, duration: 0.4, ease: EASE }}>
    <div className="part-top">
      <span className="part-no">{L(`Phần ${index + 1}`, `Part ${index + 1}`)}</span>
      <span className={`part-status ${status}`}>{status === 'done' ? <><Check size={12} strokeWidth={3} /> {L('Đã xong', 'Done')}</> : status === 'progress' ? L(`Đang làm ${answered}/${total}`, `In progress ${answered}/${total}`) : L('Chưa làm', 'Not started')}</span>
    </div>
    <span className={`part-icon ${tech ? '' : 'soft'}`}>{tech ? <ClipboardList size={24} /> : <HeartHandshake size={24} />}</span>
    <h2>{tech ? L('Kỹ năng chuyên môn', 'Technical skills') : L('Kỹ năng mềm', 'Soft skills')}</h2>
    <p className="small muted">{tech
      ? L('Trắc nghiệm kiến thức cho vị trí của bạn, mỗi kỹ năng 5 câu từ dễ đến khó.', 'Knowledge questions for your role, 5 per skill from easy to hard.')
      : L('Tình huống thực tế và việc bạn đã thực sự làm trong 3 tháng qua.', 'Real situations and what you actually did in the last 3 months.')}</p>
    <div className="part-meta">
      {total ? <span><ListIcon /> {L(`${total} câu`, `${total} questions`)}</span> : <Skeleton h={14} w={60} />}
      {minutes && <span><Clock3 size={13} /> {L(`~${minutes} phút`, `~${minutes} min`)}</span>}
      <span><ShieldCheck size={13} /> {tech ? L('Sai trừ ⅓ · đoán mò không lợi', 'Wrong −⅓ · guessing does not pay') : L('Có câu kiểm tra trung thực', 'Includes honesty checks')}</span>
    </div>
    {status === 'progress' && <div className="part-progress"><Bar percent={(answered / Math.max(1, total)) * 100} /></div>}
    {status === 'done' && summary && <div className="part-summary">{summary}</div>}
    <div className="row wrap">
      {status === 'progress' ? <>
        <button type="button" className="btn btn-primary" onClick={onStart}><PlayCircle size={16} /> {L(`Tiếp tục từ câu ${Math.min(total, (saved.index || 0) + 1)}`, `Continue from question ${Math.min(total, (saved.index || 0) + 1)}`)}</button>
        <button type="button" className="btn btn-ghost btn-sm" onClick={onRestart}><RotateCcw size={14} /> {L('Làm lại từ đầu', 'Start over')}</button>
      </> : <button type="button" className={`btn ${done ? 'btn-secondary' : 'btn-primary'}`} disabled={!test} onClick={done ? onRestart : onStart}>{done ? <><RotateCcw size={15} /> {L('Làm lại', 'Retake')}</> : <>{L('Bắt đầu', 'Start')} <ArrowRight size={15} /></>}</button>}
    </div>
  </motion.div>;
}
const ListIcon = () => <ClipboardList size={13} />;

// Skill tests (two parts) that replace self-rating. Also step 2 of onboarding.
export default function AssessmentPage() {
  const { L, t, lang } = useLanguage();
  const { plan, setPlan } = usePlan();
  const { user, setUser } = useAuth();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const onboarding = params.get('from') === 'onboarding';
  const roleKey = `${plan?.profile?.targetRole || plan?.profile?.major || ''}|${plan?.stage || 1}`;
  const saved = useSavedTests(user?.id, roleKey);
  const [tests, setTests] = useState({ tech: null, soft: null });
  const [progress, setProgress] = useState({ tech: null, soft: null });
  const [view, setView] = useState({ name: 'hub' });
  const [results, setResults] = useState({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const autoOpened = useRef(false);
  const [version, setVersion] = useState({ tech: 0, soft: 0 }); // new questions → fresh runner

  const fetchTest = async (part) => {
    const d = await api(`/quiz/${part === 'soft' ? 'soft' : 'technical'}`);
    setTests((x) => ({ ...x, [part]: d }));
    setVersion((v) => ({ ...v, [part]: v[part] + 1 }));
    return d;
  };
  // Load both parts once the plan (role) is known: a saved half-finished test wins over a new one.
  useEffect(() => {
    if (!plan || !user) return;
    let active = true;
    for (const part of PARTS) {
      const s = saved.load(part);
      if (s) { setTests((x) => ({ ...x, [part]: s.test })); setProgress((x) => ({ ...x, [part]: s })); continue; }
      fetchTest(part).catch((err) => { if (active) { if (err.data?.needsOnboarding) navigate('/onboarding'); else setError(t(err.message)); } });
    }
    return () => { active = false; };
  }, [Boolean(plan), user?.id, roleKey]); // eslint-disable-line react-hooks/exhaustive-deps

  // Links like /assessment?kind=soft open that part straight away.
  useEffect(() => {
    const kind = params.get('kind');
    if (autoOpened.current || !kind || !tests[kind === 'soft' ? 'soft' : 'tech']) return;
    autoOpened.current = true;
    setView({ name: 'quiz', part: kind === 'soft' ? 'soft' : 'tech' });
  }, [tests, params]);

  const questionsOf = (part) => {
    const test = tests[part];
    if (!test) return [];
    if (part === 'tech') return test.skills.flatMap((s) => s.questions.map((q) => ({ ...q, chip: t(s.skill) })));
    const names = Object.fromEntries((plan?.soft?.items || []).map((s) => [s.skill, lang === 'vi' ? s.vi : s.skill]));
    return test.items.map((x) => ({ ...x, chip: x.skill ? names[x.skill] : null,
      section: x.kind === 'sjt' ? L('Tình huống: bạn sẽ làm gì?', 'Scenarios: what would you do?') : L('Việc bạn đã thực sự làm (3 tháng qua)', 'What you actually did (last 3 months)') }));
  };
  const questions = useMemo(() => (view.name === 'quiz' ? questionsOf(view.part) : []), [view, tests, plan, lang]); // eslint-disable-line react-hooks/exhaustive-deps

  const remember = (part) => (answers, index) => {
    const data = { test: tests[part], answers, index };
    saved.save(part, data);
    setProgress((x) => ({ ...x, [part]: { ...data } }));
  };
  const restart = async (part) => {
    saved.clear(part);
    setProgress((x) => ({ ...x, [part]: null }));
    setError('');
    try { await fetchTest(part); setView({ name: 'quiz', part }); } catch (err) { setError(t(err.message)); }
  };

  const submit = async (part, answers, partial = false) => {
    setBusy(true); setError('');
    try {
      let d;
      if (part === 'tech') {
        const planOf = Object.fromEntries(tests.tech.skills.map((s) => [s.skill, s.questions.map((q) => q.id)]));
        d = await api('/quiz/technical', { method: 'POST', body: { answers, plan: planOf, partial } });
        if (d.user) setUser((u) => ({ ...u, ...d.user }));
      } else {
        d = await api('/quiz/soft', { method: 'POST', body: { answers, partial } });
      }
      setPlan(d.state);
      saved.clear(part);
      setProgress((x) => ({ ...x, [part]: null }));
      setResults((r) => ({ ...r, [part]: d }));
      const avg = d.results.length ? Math.round(d.results.reduce((n, x) => n + x.score, 0) / d.results.length) : 0;
      celebrate(avg >= 70
        ? { icon: '🏆', big: true, title: L(`Xuất sắc! ${avg}/100`, `Excellent! ${avg}/100`), text: L('Bạn đang ở rất gần mục tiêu thực tập.', 'You are very close to internship level.') }
        : { icon: part === 'tech' ? '🎉' : '🤝', title: L(`Hoàn thành ${part === 'tech' ? 'phần 1' : 'phần 2'}!`, `Part ${part === 'tech' ? 1 : 2} done!`), text: L('Đã có mốc để đo tiến bộ. Lộ trình được cập nhật theo kết quả.', 'Your baseline is set and the roadmap follows your results.') });
      setView({ name: 'result', part });
      fetchTest(part).catch(() => {}); // a fresh set of questions for the next attempt
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) { setError(t(err.message)); } finally { setBusy(false); }
  };
  const saveSelf = async (ratings) => {
    try { const d = await api('/assessment', { method: 'POST', body: { ratings } }); setPlan(d.state); }
    catch (err) { setError(t(err.message)); }
  };
  const backToHub = () => { setView({ name: 'hub' }); if (params.get('kind')) setParams(onboarding ? { from: 'onboarding' } : {}, { replace: true }); window.scrollTo({ top: 0 }); };
  const techDone = (plan?.analysis?.testedCount || 0) > 0;
  const softDone = (plan?.soft?.testedCount || 0) > 0;
  // Leaving onboarding without any test still needs a baseline: use the profile-based estimate.
  const finish = async () => {
    if (onboarding && !techDone) {
      const ratings = Object.fromEntries((plan?.analysis?.skills || []).map((s) => [s.skill, s.suggestedRating || 1]));
      if (Object.keys(ratings).length) await saveSelf(ratings);
    }
    navigate(onboarding ? '/dashboard' : '/skills');
  };
  const techSummary = techDone && L(`Trung bình ${plan.analysis.averageCurrent}/100 · đã test ${plan.analysis.testedCount}/${plan.analysis.skills.length} kỹ năng`, `Average ${plan.analysis.averageCurrent}/100 · ${plan.analysis.testedCount}/${plan.analysis.skills.length} skills tested`);
  const softSummary = softDone && L(`Trung bình ${plan.soft.average ?? '—'}/100 · đã test ${plan.soft.testedCount}/${plan.soft.total} kỹ năng`, `Average ${plan.soft.average ?? '—'}/100 · ${plan.soft.testedCount}/${plan.soft.total} skills tested`);
  const partName = (part) => (part === 'tech' ? L('Phần 1 · Kỹ năng chuyên môn', 'Part 1 · Technical skills') : L('Phần 2 · Kỹ năng mềm', 'Part 2 · Soft skills'));

  return <div className="flow">
    <header className="flow-top"><Brand to="/dashboard" /><LanguageSwitch /></header>
    <div className="flow-body">
      {onboarding && <Stepper step={2} />}
      {view.name === 'hub' && <div className="flow-head">
        <span className="eyebrow">{onboarding ? L('Bước 2/2', 'Step 2 of 2') : L('Đánh giá kỹ năng', 'Skill assessment')}</span>
        <h1>{L('Bài test kỹ năng gồm 2 phần', 'The skill test has two parts')}</h1>
        <p className="lead">{L('Làm phần nào trước cũng được. Đang làm mà thoát ra, lần sau vào sẽ tiếp tục đúng câu đang dở. Không có thời gian thì bấm "Bỏ qua phần còn lại" — hệ thống chấm theo những câu bạn đã làm.', 'Do either part first. If you leave half-way, you continue from the same question next time. Short on time? "Skip the rest" scores what you have answered.')}</p>
      </div>}
      <Notice>{error}</Notice>

      {view.name === 'hub' && <>
        <div className="parts">
          <PartCard part="tech" index={0} test={tests.tech} saved={progress.tech} done={techDone} summary={techSummary} L={L} onStart={() => setView({ name: 'quiz', part: 'tech' })} onRestart={() => restart('tech')} />
          <PartCard part="soft" index={1} test={tests.soft} saved={progress.soft} done={softDone} summary={softSummary} L={L} onStart={() => setView({ name: 'quiz', part: 'soft' })} onRestart={() => restart('soft')} />
        </div>
        <div className="sticky-actions">
          <span className="small muted">{techDone && softDone ? L('Bạn đã làm xong cả 2 phần.', 'Both parts are done.') : onboarding ? L('Chưa làm hết cũng được: lộ trình dùng mức ước tính từ hồ sơ, làm test sau ở trang Kỹ năng.', 'You can finish later: the roadmap uses an estimate from your profile until then.') : L('Kết quả cập nhật ngay vào trang Kỹ năng và lộ trình.', 'Results update your Skills page and roadmap right away.')}</span>
          <button type="button" className={`btn ${techDone || softDone ? 'btn-primary' : 'btn-ghost'}`} onClick={finish}>{onboarding ? (techDone || softDone ? L('Vào trang tổng quan', 'Go to overview') : L('Bỏ qua, làm sau', 'Skip for now')) : L('Xong', 'Done')} <ArrowRight size={15} /></button>
        </div>
      </>}

      {view.name === 'quiz' && <>
        <div className="row between wrap">
          <button type="button" className="btn btn-ghost btn-sm" onClick={backToHub}><ArrowLeft size={14} /> {L('Về 2 phần bài test (đã lưu)', 'Back to both parts (saved)')}</button>
          <span className="badge badge-soft">{partName(view.part)}</span>
        </div>
        {!tests[view.part] ? <Skeleton h={360} r={16} /> : <Card className="quiz-card"><QuizRunner key={`${view.part}-${version[view.part]}`}
          questions={questions} busy={busy} allowSkip={view.part === 'tech'}
          initialAnswers={progress[view.part]?.answers} initialIndex={progress[view.part]?.index || 0}
          onProgress={remember(view.part)} onSkipRest={(answers) => submit(view.part, answers, true)}
          onSubmit={(answers) => submit(view.part, answers)} submitLabel={L('Nộp bài và xem kết quả', 'Submit and see results')} /></Card>}
      </>}

      {view.name === 'result' && <>
        {view.part === 'tech'
          ? <TechResults results={results.tech.results} untested={tests.tech?.untested || []} analysis={results.tech.state?.analysis} onSaveSelf={saveSelf} L={L} t={t} />
          : <SoftResults data={results.soft} soft={results.soft.state?.soft} L={L} lang={lang} />}
        <div className="sticky-actions">
          <button type="button" className="btn btn-ghost" onClick={backToHub}><ArrowLeft size={15} /> {L('Về 2 phần bài test', 'Back to both parts')}</button>
          {view.part === 'tech' && !softDone
            ? <button type="button" className="btn btn-primary" onClick={() => setView({ name: 'quiz', part: 'soft' })}>{L('Làm tiếp phần 2: Kỹ năng mềm', 'Continue with part 2: Soft skills')} <ArrowRight size={15} /></button>
            : view.part === 'soft' && !techDone
              ? <button type="button" className="btn btn-primary" onClick={() => setView({ name: 'quiz', part: 'tech' })}>{L('Làm tiếp phần 1: Chuyên môn', 'Continue with part 1: Technical')} <ArrowRight size={15} /></button>
              : <button type="button" className="btn btn-primary" onClick={finish}>{onboarding ? L('Vào trang tổng quan', 'Go to overview') : L('Xem trang Kỹ năng', 'Open Skills')} <ArrowRight size={15} /></button>}
        </div>
      </>}
    </div>
  </div>;
}
