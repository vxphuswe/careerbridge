import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Brain, ClipboardList, HeartHandshake, Info, ShieldCheck, Timer, Target } from 'lucide-react';
import { api } from '../lib/api';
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

const levelName = (score, L) => L(...RATING_LABELS[(score >= 83 ? 5 : score >= 65 ? 4 : score >= 45 ? 3 : score >= 25 ? 2 : 1) - 1]);

function Intro({ kind, test, onStart, onSkip, L }) {
  const tech = kind === 'tech';
  const count = tech ? test.total : test.total;
  const rules = tech ? [
    [Target, L(`${test.skills.length} kỹ năng của vị trí bạn chọn, mỗi kỹ năng ${test.perSkill} câu từ dễ đến khó.`, `${test.skills.length} skills for your role, ${test.perSkill} questions each from easy to hard.`)],
    [ShieldCheck, L('Đúng +1 (câu khó tính nhiều hơn), sai −⅓, "Mình chưa biết" 0. Đoán mò không có lợi — cứ trả lời thật.', 'Right +1 (hard ones weigh more), wrong −⅓, "I don\'t know" 0. Guessing does not pay — answer honestly.')],
    [Brain, L('Kết quả thay cho tự chấm và quyết định lộ trình. Làm lại bất cứ lúc nào ở trang Kỹ năng.', 'Results replace self-rating and shape your roadmap. Retake any time on the Skills page.')]
  ] : [
    [HeartHandshake, L('24 tình huống ở trường và nơi làm việc: chọn cách bạn THỰC SỰ sẽ làm.', '24 school and work scenarios: pick what you would ACTUALLY do.')],
    [Timer, L('16 câu về việc bạn đã làm trong 3 tháng qua — hành vi thật dự đoán tốt hơn ý kiến về bản thân.', '16 questions about what you did in the last 3 months — real behaviour predicts better than opinions.')],
    [ShieldCheck, L('Vài câu kiểm tra độ trung thực. Trả lời "quá hoàn hảo" sẽ làm kết quả kém tin cậy.', 'A few honesty checks. "Too perfect" answers make the result less reliable.')]
  ];
  return <Card className="test-intro">
    <span className="test-intro-icon">{tech ? <ClipboardList size={26} /> : <HeartHandshake size={26} />}</span>
    <h2>{tech ? L('Bài test kỹ năng chuyên môn', 'Technical skill test') : L('Bài test kỹ năng mềm', 'Soft-skill test')}</h2>
    <p className="muted">{L(`${count} câu · khoảng ${Math.max(5, Math.round(count * (tech ? 0.35 : 0.2)))} phút`, `${count} questions · about ${Math.max(5, Math.round(count * (tech ? 0.35 : 0.2)))} minutes`)}</p>
    <ul className="test-rules">{rules.map(([Icon, text]) => <li key={text}><Icon size={16} /><span>{text}</span></li>)}</ul>
    {tech && test.untested.length > 0 && <div className="callout info"><Info size={15} /><span className="small">{L(`Chưa có câu hỏi cho: ${test.untested.length} kỹ năng — bạn tự chấm nhanh sau bài test.`, `No questions yet for ${test.untested.length} skills — you will rate those after the test.`)}</span></div>}
    <div className="row wrap center-row">
      <button type="button" className="btn btn-primary btn-lg" onClick={onStart}>{L('Bắt đầu', 'Start')} <ArrowRight size={16} /></button>
      {onSkip && <button type="button" className="btn btn-ghost" onClick={onSkip}>{L('Để sau', 'Later')}</button>}
    </div>
  </Card>;
}

function TechResults({ results, untested, analysis, onSaveSelf, onDone, onSoft, L, t }) {
  const [ratings, setRatings] = useState({});
  const [busy, setBusy] = useState(false);
  const avg = Math.round(results.reduce((s, r) => s + r.score, 0) / Math.max(1, results.length));
  const skills = analysis?.skills || [];
  const saveSelf = async () => { setBusy(true); try { await onSaveSelf(ratings); } finally { setBusy(false); } };
  return <div className="stack">
    <Card>
      <CardHead icon={ClipboardList} tone="wine" eyebrow={L('Kết quả', 'Results')} title={L('Bài test chuyên môn', 'Technical test')} sub={L('Điểm từ 10 đến 95; cộng thêm tới 20 điểm minh chứng khi bạn hoàn thành nhiệm vụ. Mục tiêu 80.', 'Scores run from 10 to 95; tasks add up to 20 evidence points. Target 80.')} />
      <div className="grid g-side">
        <div className="stack-sm">
          <div className="result-hero"><b className="num"><CountUp value={avg} /></b><span>/100 · {levelName(avg, L)}</span></div>
          {skills.length >= 3 && <RadarChart axes={skills.map((s) => s.skill)} values={skills.map((s) => s.current)} targets={skills.map(() => 80)} size="sm" />}
        </div>
        <div className="result-list">{results.map((r, i) => <motion.div key={r.skill} className="result-row" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05, ease: EASE }}>
          <div className="row between"><b>{t(r.skill)}</b><span className="num strong" style={{ color: levelColor(r.score) }}>{r.score}</span></div>
          <Bar percent={r.score} color={levelColor(r.score)} />
          <small className="muted">{L(`Đúng ${r.correct}/${r.total} · sai ${r.wrong} · chưa biết ${r.unknown} · ${levelName(r.score, L)}`, `${r.correct}/${r.total} right · ${r.wrong} wrong · ${r.unknown} unknown · ${levelName(r.score, L)}`)}</small>
        </motion.div>)}</div>
      </div>
    </Card>
    {untested.length > 0 && <Card>
      <CardHead icon={Target} eyebrow={L('Còn lại', 'Remaining')} title={L('Tự chấm nhanh các kỹ năng chưa có bài test', 'Quick self-rating for untested skills')} />
      <div className="rate-list">{untested.map((skill) => <div key={skill} className="rate-row"><div><b>{t(skill)}</b></div><RatingScale name={t(skill)} value={ratings[skill]} onChange={(v) => setRatings((r) => ({ ...r, [skill]: v }))} /></div>)}</div>
      <div className="row" style={{ marginTop: 12 }}><button type="button" className="btn btn-secondary" disabled={busy || !Object.keys(ratings).length} onClick={saveSelf}>{L('Lưu tự chấm', 'Save ratings')}</button></div>
    </Card>}
    <div className="sticky-actions">
      <button type="button" className="btn btn-ghost" onClick={onSoft}><HeartHandshake size={15} /> {L('Làm tiếp bài test kỹ năng mềm', 'Continue with the soft-skill test')}</button>
      <button type="button" className="btn btn-primary" onClick={onDone}>{L('Xem lộ trình của tôi', 'See my roadmap')} <ArrowRight size={15} /></button>
    </div>
  </div>;
}

function SoftResults({ data, onDone, L, lang, soft }) {
  const names = Object.fromEntries((soft?.items || []).map((s) => [s.skill, lang === 'vi' ? s.vi : s.skill]));
  return <div className="stack">
    <Card>
      <CardHead icon={HeartHandshake} tone="ok" eyebrow={L('Kết quả', 'Results')} title={L('Bài test kỹ năng mềm', 'Soft-skill test')} sub={L('65% tình huống + 35% hành vi thực tế trong 3 tháng qua. Nhờ bạn cùng nhóm hoặc giảng viên xác nhận để điểm tin cậy hơn.', '65% scenarios + 35% real behaviour. Ask a teammate or lecturer to confirm for a more reliable score.')} />
      {data.validity === 'low' && <Notice type="info">{L('Một số câu trả lời có vẻ "quá hoàn hảo", nên kết quả được giảm nhẹ và đánh dấu kém tin cậy. Hãy nhờ người khác xác nhận ở trang Kỹ năng.', 'Some answers look "too perfect", so the result was lowered slightly and marked less reliable. Ask someone to confirm on the Skills page.')}</Notice>}
      <div className="result-list two">{data.results.map((r, i) => <motion.div key={r.skill} className="result-row" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04, ease: EASE }}>
        <div className="row between"><b>{names[r.skill] || r.skill}</b><span className="num strong" style={{ color: levelColor(r.score) }}>{r.score}</span></div>
        <Bar percent={r.score} color={levelColor(r.score)} />
        <small className="muted">{L(`Tình huống ${r.sjt}% · Hành vi ${r.freq}%`, `Scenarios ${r.sjt}% · Behaviour ${r.freq}%`)}</small>
      </motion.div>)}</div>
    </Card>
    <div className="sticky-actions"><span className="small muted">{L('Tiếp theo: nhờ người khác xác nhận ở Kỹ năng › Kỹ năng mềm.', 'Next: ask someone to confirm in Skills › Soft skills.')}</span><button type="button" className="btn btn-primary" onClick={onDone}>{L('Xong', 'Done')} <ArrowRight size={15} /></button></div>
  </div>;
}

// Skill tests (technical and soft) that replace self-rating. Also step 2 of onboarding.
export default function AssessmentPage() {
  const { L, t, lang } = useLanguage();
  const { plan, setPlan } = usePlan();
  const { setUser } = useAuth();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const kind = params.get('kind') === 'soft' ? 'soft' : 'tech';
  const onboarding = params.get('from') === 'onboarding';
  const [test, setTest] = useState(null);
  const [phase, setPhase] = useState('intro');
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setTest(null); setPhase('intro'); setResult(null); setError('');
    api(`/quiz/${kind === 'soft' ? 'soft' : 'technical'}`).then((d) => { if (active) setTest(d); })
      .catch((err) => { if (active) { if (err.data?.needsOnboarding) navigate('/onboarding'); else setError(t(err.message)); } });
    return () => { active = false; };
  }, [kind]); // eslint-disable-line react-hooks/exhaustive-deps

  const questions = useMemo(() => {
    if (!test) return [];
    if (kind === 'tech') return test.skills.flatMap((s) => s.questions.map((q) => ({ ...q, chip: t(s.skill) })));
    const names = Object.fromEntries((plan?.soft?.items || []).map((s) => [s.skill, lang === 'vi' ? s.vi : s.skill]));
    return test.items.map((x) => ({ ...x, chip: x.skill ? names[x.skill] : null,
      section: x.kind === 'sjt' ? L('Phần 1 · Tình huống: bạn sẽ làm gì?', 'Part 1 · Scenarios: what would you do?') : L('Phần 2 · Việc bạn đã thực sự làm (3 tháng qua)', 'Part 2 · What you actually did (last 3 months)') }));
  }, [test, kind, plan, lang]); // eslint-disable-line react-hooks/exhaustive-deps

  const submit = async (answers) => {
    setBusy(true); setError('');
    try {
      if (kind === 'tech') {
        const planOf = Object.fromEntries(test.skills.map((s) => [s.skill, s.questions.map((q) => q.id)]));
        const d = await api('/quiz/technical', { method: 'POST', body: { answers, plan: planOf } });
        setPlan(d.state); if (d.user) setUser((u) => ({ ...u, ...d.user }));
        setResult(d);
      } else {
        const d = await api('/quiz/soft', { method: 'POST', body: { answers } });
        setPlan(d.state);
        setResult(d);
      }
      setPhase('done');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) { setError(t(err.message)); } finally { setBusy(false); }
  };
  const saveSelf = async (ratings) => {
    try { const d = await api('/assessment', { method: 'POST', body: { ratings } }); setPlan(d.state); }
    catch (err) { setError(t(err.message)); }
  };
  const finish = () => navigate(onboarding ? '/dashboard' : '/skills');
  // Skipping the very first test still needs a baseline: rate every skill quickly instead.
  const skip = async () => {
    if (!onboarding) { navigate(-1); return; }
    const ratings = Object.fromEntries((plan?.analysis?.skills || []).map((s) => [s.skill, s.suggestedRating || 1]));
    if (Object.keys(ratings).length) await saveSelf(ratings);
    navigate('/dashboard');
  };

  return <div className="flow">
    <header className="flow-top"><Brand to="/dashboard" /><LanguageSwitch /></header>
    <div className="flow-body">
      {onboarding && <Stepper step={2} />}
      <div className="flow-head">
        <span className="eyebrow">{onboarding ? L('Bước 2/2', 'Step 2 of 2') : L('Đánh giá kỹ năng', 'Skill assessment')}</span>
        <h1>{kind === 'tech' ? L('Bạn đang ở mức nào?', 'Where are you now?') : L('Kỹ năng mềm của bạn', 'Your soft skills')}</h1>
        <p className="lead">{kind === 'tech' ? L('Trả lời thật để lộ trình vừa sức. Đây là mốc ban đầu để đo tiến bộ, không phải kỳ thi.', 'Answer honestly so the roadmap fits. This is your baseline, not an exam.') : L('Không có đáp án "đẹp" — chọn điều bạn thực sự sẽ làm.', 'There is no "nice" answer — pick what you would really do.')}</p>
        {!onboarding && phase !== 'done' && <div className="row wrap"><button type="button" className={`chip ${kind === 'tech' ? 'on' : ''}`} onClick={() => setParams({ kind: 'tech' })}>{L('Chuyên môn', 'Technical')}</button><button type="button" className={`chip ${kind === 'soft' ? 'on' : ''}`} onClick={() => setParams({ kind: 'soft' })}>{L('Kỹ năng mềm', 'Soft skills')}</button></div>}
      </div>
      <Notice>{error}</Notice>
      {!test ? <Skeleton h={360} r={16} />
        : phase === 'intro' ? <Intro kind={kind} test={test} L={L} onStart={() => setPhase('quiz')} onSkip={skip} />
        : phase === 'quiz' ? <Card className="quiz-card"><QuizRunner questions={questions} onSubmit={submit} busy={busy} allowSkip={kind === 'tech'} submitLabel={L('Nộp bài và xem kết quả', 'Submit and see results')} /></Card>
        : kind === 'tech' ? <TechResults results={result.results} untested={test.untested} analysis={result.state?.analysis} onSaveSelf={saveSelf} onDone={finish} onSoft={() => setParams(onboarding ? { kind: 'soft', from: 'onboarding' } : { kind: 'soft' })} L={L} t={t} />
        : <SoftResults data={result} soft={result.state?.soft} onDone={finish} L={L} lang={lang} />}
      {phase === 'quiz' && <button type="button" className="btn btn-ghost btn-sm" onClick={() => setPhase('intro')}><ArrowLeft size={14} /> {L('Thoát bài test', 'Leave the test')}</button>}
    </div>
  </div>;
}
