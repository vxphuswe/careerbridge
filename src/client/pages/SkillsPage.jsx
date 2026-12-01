import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, ChevronDown, ClipboardList, Crosshair, HeartHandshake, Lightbulb, Save, Sparkles, TrendingUp, Undo2 } from 'lucide-react';
import { usePlan } from '../hooks';
import { api } from '../lib/api';
import { Card, CardHead, ErrorState, Notice, Page, PageHead, PageLoader, PriorityBadge, RatingScale, Segmented } from '../components/ui';
import { RadarChart, Trend, levelColor } from '../components/charts';
import SoftSkills from '../components/SoftSkills';
import { Bar, Collapse, CountUp, EASE } from '../lib/motion';
import { TARGET_LEVEL, previewScore } from '../lib/skillModel';
import { explainSkill } from '../lib/explain';
import { useLanguage } from '../i18n';

function SkillRow({ row, index, open, onToggle, onRate }) {
  const { t, L } = useLanguage();
  return <motion.div layout="position" className={`skill-row ${open ? 'open' : ''} ${row.changed ? 'changed' : ''}`} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, delay: Math.min(index * 0.04, 0.3), ease: EASE }}>
    <button type="button" className="skill-head" onClick={onToggle} aria-expanded={open}>
      <span className="skill-no" style={{ color: levelColor(row.current), background: 'color-mix(in srgb, currentColor 12%, transparent)' }}>{String(index + 1).padStart(2, '0')}</span>
      <span className="skill-name"><b>{t(row.skill)}</b><small>{row.gap > 0 ? L(`Thiếu ${row.gap} điểm`, `${row.gap} points to go`) : L('Đạt mục tiêu', 'On target')}{row.completedTasks ? ` · ${row.completedTasks} ${L('bài đã làm', 'tasks done')}` : ''}</small><i className={`src src-${row.source}`}>{row.source === 'test' ? L(`bài test ${row.test?.correct}/${row.test?.total}`, `test ${row.test?.correct}/${row.test?.total}`) : row.source === 'self' ? L('tự chấm', 'self-rated') : L('ước tính', 'estimated')}</i></span>
      <span className="skill-meter"><Bar percent={row.current} color={levelColor(row.current)} /><i className="target" style={{ left: `${TARGET_LEVEL}%` }} /></span>
      <span className="skill-score"><CountUp value={row.current} duration={0.5} /><small>/100</small></span>
      <PriorityBadge priority={row.gap > 0 ? row.priority : null} />
      <ChevronDown size={16} className={`chev ${open ? 'open' : ''}`} />
    </button>
    <Collapse open={open}>
      <div className="skill-body">
        <div className="stack-sm">
          <div className="explain"><b><Lightbulb size={13} /> {L('Giải thích', 'Explanation')}</b>{explainSkill(row, t, L)}</div>
          <span className="tiny muted">{L('Cần luyện', 'What to practise')}</span>
          <p className="small">{t(row.description)}</p>
          {row.exercises.length > 0 && <ul className="list-check">{row.exercises.map((x) => <li key={x}><CheckCircle2 size={14} /> {t(x)}</li>)}</ul>}
        </div>
        <div className="stack-sm">
          <span className="tiny muted">{L('Mức hiện tại của bạn', 'Your current level')}</span>
          {row.source === 'test' ? <div className="test-result">
            <b className="num">{row.baseScore}<small>/95</small></b>
            <span className="small muted">{L(`Bài test: đúng ${row.test.correct}/${row.test.total} câu`, `Test: ${row.test.correct}/${row.test.total} correct`)}</span>
            <Link to="/assessment?kind=tech" className="btn btn-ghost btn-sm">{L('Làm lại bài test', 'Retake the test')} <ArrowRight size={13} /></Link>
          </div> : <>
            <RatingScale name={t(row.skill)} value={row.r} onChange={onRate} />
            <Link to="/assessment?kind=tech" className="small"><ClipboardList size={13} /> {L('Làm bài test để đo chính xác hơn', 'Take the test for a more accurate level')}</Link>
          </>}
          {row.evidence > 0 && <span className="badge badge-ok"><Sparkles size={11} /> +{row.evidence} {L('điểm minh chứng từ nhiệm vụ', 'evidence points from tasks')}</span>}
          <p className="tiny muted">{L('Điểm = mức tự đánh giá + điểm minh chứng (4 điểm/nhiệm vụ, tối đa 20).', 'Score = self rating + evidence (4 per task, max 20).')}</p>
        </div>
      </div>
    </Collapse>
  </motion.div>;
}

function Technical({ plan }) {
  const { L, t, pick } = useLanguage();
  const { setPlan } = usePlan();
  const skills = plan.analysis.skills;
  const saved = useMemo(() => Object.fromEntries(skills.map((s) => [s.skill, s.rating ?? s.suggestedRating])), [skills]);
  const [ratings, setRatings] = useState(saved);
  const [open, setOpen] = useState(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState(null);
  useEffect(() => setRatings(saved), [saved]);
  // Tested skills keep their measured score; only untested ones can be re-rated by hand.
  const rows = skills.map((s) => { if (s.source === 'test') return { ...s, r: s.rating, changed: false }; const r = ratings[s.skill]; const current = previewScore(r, s.evidence); return { ...s, r, current, gap: Math.max(0, TARGET_LEVEL - current), changed: r !== (s.rating ?? s.suggestedRating) }; });
  const dirty = rows.some((r) => r.changed);
  const avg = Math.round(rows.reduce((a, r) => a + r.current, 0) / Math.max(1, rows.length));
  const history = plan.assessment.history || [];
  const baseline = history[0];
  const save = async () => {
    setBusy(true); setNotice(null);
    try {
      const d = await api('/assessment', { method: 'POST', body: { ratings: Object.fromEntries(rows.filter((r) => r.source !== 'test').map((r) => [r.skill, r.r])) } });
      setPlan(d.state);
      setNotice({ type: 'success', text: d.tasksRegenerated ? L('Đã lưu đánh giá. Lộ trình được sắp xếp lại theo kết quả mới.', 'Saved. The roadmap was reordered for your new results.') : L('Đã lưu đánh giá. Lộ trình giữ nguyên để không mất tiến độ.', 'Saved. Your roadmap is kept so no progress is lost.') });
    } catch (err) { setNotice({ type: 'error', text: t(err.message) }); } finally { setBusy(false); }
  };
  const tested = skills.filter((s) => s.source === 'test').length;
  return <div className="stack-lg">
    <div className="test-cta">
      <span className="test-cta-icon"><ClipboardList size={20} /></span>
      <div className="stack-sm">
        <b>{tested ? L(`Đã đo bằng bài test ${tested}/${skills.length} kỹ năng`, `${tested}/${skills.length} skills measured by test`) : L('Đo kỹ năng bằng bài test thay vì tự chấm', 'Measure your skills with a test instead of self-rating')}</b>
        <span className="small">{L('Mỗi kỹ năng khoảng 5 câu từ dễ đến khó. Sai trừ ⅓ điểm, "chưa biết" 0 điểm — nên đoán mò không có lợi và kết quả sát thực tế hơn.', 'About 5 questions per skill, easy to hard. Wrong answers cost ⅓, "I don\'t know" 0 — guessing does not pay, so results are closer to reality.')}</span>
      </div>
      <Link to="/assessment?kind=tech" className="btn btn-primary">{tested ? L('Làm lại', 'Retake') : L('Làm bài test', 'Take the test')} <ArrowRight size={15} /></Link>
    </div>
    <div className="grid g-side">
      <Card>
        <CardHead icon={Crosshair} tone="wine" eyebrow={L('Radar kỹ năng', 'Skill radar')} title={L('Hiện tại so với mục tiêu', 'Now vs target')} />
        <RadarChart axes={rows.map((r) => r.skill)} values={rows.map((r) => r.current)} targets={rows.map((r) => r.target)} baseline={baseline ? rows.map((r) => baseline.scores?.[r.skill]) : null} size="sm" />
        <div className="kpis two">
          <div className="kpi"><span>{L('Trung bình', 'Average')}</span><b className="num"><CountUp value={avg} /><small>/100</small></b></div>
          <div className="kpi"><span>{L('Đạt mục tiêu', 'On target')}</span><b className="num">{rows.filter((r) => r.gap === 0).length}<small>/{rows.length}</small></b></div>
        </div>
      </Card>
      <Card>
        <CardHead icon={TrendingUp} tone="navy" eyebrow={L('Kết quả phân tích', 'Analysis')} title={pick(plan.analysis.headline)} sub={[plan.analysis.summary ? pick(plan.analysis.summary) : null, plan.analysis.jdKeywords.length ? `${L('Từ khóa trong JD', 'JD keywords')}: ${plan.analysis.jdKeywords.join(', ')}` : null].filter(Boolean).join(' · ')} />
        <div className="grid g-2 tight">
          <div className="stack-sm"><span className="label ok-text"><CheckCircle2 size={13} /> {L('Điểm mạnh', 'Strengths')}</span>{plan.analysis.strengths.map((s, i) => <p key={i} className="small">{pick(s)}</p>)}</div>
          <div className="stack-sm"><span className="label wine-text"><Lightbulb size={13} /> {L('Cần cải thiện', 'To improve')}</span>{plan.analysis.weaknesses.map((s, i) => <p key={i} className="small">{pick(s)}</p>)}</div>
        </div>
        <div className="divider" />
        <span className="label">{L('Tiến bộ qua các lần đánh giá', 'Progress across assessments')}</span>
        <Trend points={[...history.slice(-6).map((h) => ({ value: h.average, at: h.at })), { value: plan.analysis.averageCurrent, live: true }]} height={150} />
        <Link to="/report" className="small">{L('Xem biểu đồ tiến bộ lớn', 'Open the full progress chart')} <ArrowRight size={12} /></Link>
      </Card>
    </div>
    <Card>
      <CardHead icon={Crosshair} eyebrow={L('Chi tiết', 'Details')} title={L('Từng kỹ năng', 'Skill by skill')} sub={L('Bấm vào kỹ năng để xem giải thích và cách luyện. Kỹ năng chưa có bài test có thể tự chấm.', 'Tap a skill for the explanation and how to practise. Untested skills can be self-rated.')}
        actions={dirty && <div className="row"><button type="button" className="btn btn-ghost btn-sm" onClick={() => setRatings(saved)} disabled={busy}><Undo2 size={13} /> {L('Hoàn tác', 'Undo')}</button><button type="button" className="btn btn-primary btn-sm" onClick={save} disabled={busy}><Save size={14} /> {busy ? L('Đang lưu…', 'Saving…') : L('Lưu đánh giá', 'Save assessment')}</button></div>} />
      <Notice type={notice?.type}>{notice?.text}</Notice>
      <div className="skill-list">{rows.map((row, i) => <SkillRow key={row.skill} row={row} index={i} open={open === row.skill} onToggle={() => setOpen((o) => (o === row.skill ? null : row.skill))} onRate={(v) => setRatings((r) => ({ ...r, [row.skill]: v }))} />)}</div>
    </Card>
  </div>;
}

export default function SkillsPage() {
  const { plan, loading, error, refresh } = usePlan();
  const { L } = useLanguage();
  const [params, setParams] = useSearchParams();
  const tab = params.get('tab') === 'soft' ? 'soft' : 'tech';
  if (loading) return <PageLoader />;
  if (error || !plan) return <ErrorState message={error} onRetry={() => refresh().catch(() => {})} />;
  return <Page>
    <PageHead icon={Crosshair} eyebrow={L('Kỹ năng', 'Skills')} title={L('Bạn mạnh ở đâu, cần thêm gì?', 'Where are you strong, what is missing?')}
      lead={L('Kỹ năng chuyên môn dựa trên tự đánh giá + minh chứng thực hành. Kỹ năng mềm cần thêm người khác xác nhận.', 'Technical skills = self rating + practice evidence. Soft skills also need confirmation from someone else.')}
      actions={<Segmented value={tab} onChange={(v) => setParams(v === 'soft' ? { tab: 'soft' } : {})} options={[{ value: 'tech', label: L('Chuyên môn', 'Technical'), icon: Crosshair, count: plan.analysis.skills.length }, { value: 'soft', label: L('Kỹ năng mềm', 'Soft skills'), icon: HeartHandshake, count: plan.soft.total }]} />} />
    <motion.div key={tab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, ease: EASE }}>
      {tab === 'soft' ? <SoftSkills plan={plan} /> : <Technical plan={plan} />}
    </motion.div>
  </Page>;
}
