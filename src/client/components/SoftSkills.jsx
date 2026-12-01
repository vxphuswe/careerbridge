import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { AlertTriangle, ArrowRight, BadgeCheck, ChevronDown, ClipboardCopy, ClipboardList, Eye, FileText, HeartHandshake, Save, UserCheck, Users } from 'lucide-react';
import { api } from '../lib/api';
import { usePlan } from '../hooks';
import { useLanguage } from '../i18n';
import { Collapse, EASE } from '../lib/motion';
import { ScoreRing } from './charts';
import { Notice, RatingScale } from './ui';

const VERIFIERS = [['peer', 'Bạn cùng nhóm', 'Teammate'], ['lecturer', 'Giảng viên', 'Lecturer'], ['mentor', 'Mentor', 'Mentor'], ['manager', 'Người quản lý', 'Manager']];

export function ConfidenceBadge({ item }) {
  const { L } = useLanguage();
  if (item.confidence === 'verified') return <span className="badge badge-ok"><BadgeCheck size={12} /> {L('Có người xác nhận', 'Confirmed')}</span>;
  if (item.confidence === 'test') return <span className="badge badge-soft"><ClipboardList size={12} /> {L('Có bài test', 'Tested')}</span>;
  if (item.confidence === 'evidence') return <span className="badge badge-info"><FileText size={12} /> {L('Có minh chứng', 'Evidence')}</span>;
  if (item.confidence === 'self') return <span className="badge badge-warn"><Eye size={12} /> {L('Chỉ tự đánh giá', 'Self only')}</span>;
  return <span className="badge">{L('Chưa đánh giá', 'Not assessed')}</span>;
}

function requestText(item, L) {
  return L(
    `Chào bạn, mình đang tự đánh giá kỹ năng "${item.vi}" trong ứng dụng CareerBridge. Bạn có thể chấm giúp mình từ 1 đến 5 không (1 = chưa thấy, 3 = khá ổn, 5 = rất tốt)?\nCác biểu hiện để tham khảo:\n${item.indicators.map((x) => `- ${x.vi}`).join('\n')}\nNếu được, cho mình một ví dụ cụ thể bạn đã thấy nhé. Cảm ơn bạn!`,
    `Hi! I am assessing my "${item.skill}" skill in CareerBridge. Could you rate me from 1 to 5 (1 = not seen, 3 = fairly good, 5 = excellent)?\nBehaviours to consider:\n${item.indicators.map((x) => `- ${x.en}`).join('\n')}\nA concrete example you noticed would help a lot. Thank you!`
  );
}

const draftOf = (item) => ({ self: item.self, peer: item.peer, verifier: item.verifier || 'peer', verifierName: item.verifierName, evidence: item.evidence, indicators: item.indicators.map((x) => x.checked) });

function SoftCard({ item, open, onToggle, index }) {
  const { L, pick, lang, t } = useLanguage();
  const { setPlan } = usePlan();
  const [draft, setDraft] = useState(() => draftOf(item));
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState(null);
  const [copied, setCopied] = useState(false);
  useEffect(() => { setDraft(draftOf(item)); }, [item.updatedAt]); // eslint-disable-line react-hooks/exhaustive-deps
  const set = (key) => (value) => setDraft((d) => ({ ...d, [key]: value }));
  const dirty = JSON.stringify(draft) !== JSON.stringify(draftOf(item));
  const save = async () => {
    setSaving(true); setNotice(null);
    try {
      const data = await api(`/assessment/soft/${encodeURIComponent(item.skill)}`, { method: 'PUT', body: draft });
      setPlan(data.state);
      setNotice({ type: 'success', text: L('Đã lưu. Điểm và biểu đồ đã cập nhật.', 'Saved. Scores and charts are updated.') });
    } catch (err) { setNotice({ type: 'error', text: t(err.message) }); } finally { setSaving(false); }
  };
  const copy = async () => { try { await navigator.clipboard.writeText(requestText(item, L)); setCopied(true); setTimeout(() => setCopied(false), 1600); } catch { /* blocked */ } };
  const name = lang === 'vi' ? item.vi : item.skill;
  const own = item.test ? `${item.test.score}/100` : `${item.self}/5`;
  return <motion.div layout="position" className={`soft-card ${open ? 'open' : ''}`} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, delay: Math.min(index * 0.04, 0.3), ease: EASE }}>
    <button type="button" className="soft-head" onClick={onToggle} aria-expanded={open}>
      <ScoreRing value={item.score} size={52} />
      <span className="soft-title"><b>{name}</b><small>{pick(item.desc)}</small><span className="row wrap" style={{ gap: 6 }}><ConfidenceBadge item={item} />{item.blindSpot && <span className="badge badge-wine"><AlertTriangle size={11} /> {L('Điểm mù', 'Blind spot')}</span>}</span></span>
      <ChevronDown size={16} className={`chev ${open ? 'open' : ''}`} />
    </button>
    <Collapse open={open}>
      <div className="soft-body">
        {item.blindSpot && <div className="callout warn"><AlertTriangle size={15} /><span>{item.blindSpot === 'over'
          ? L(`Kết quả của bạn (${own}) cao hơn nhiều so với người xác nhận (${item.peer}/5). Hãy hỏi họ ví dụ cụ thể để biết cần cải thiện gì.`, `Your result (${own}) is well above your verifier's ${item.peer}/5. Ask them for a concrete example.`)
          : L(`Người xác nhận chấm ${item.peer}/5, cao hơn kết quả của bạn (${own}). Bạn đang đánh giá thấp bản thân!`, `Your verifier gave ${item.peer}/5, higher than your ${own}. You are underrating yourself!`)}</span></div>}
        <div className="soft-section">
          <span className="label"><span className="step">1</span> {item.test ? L('Kết quả bài test tình huống', 'Scenario test result') : L('Bài test hoặc tự đánh giá', 'Test or self rating')}</span>
          {item.test ? <div className="test-result">
            <b className="num">{item.test.score}<small>/100</small></b>
            <span className="small muted">{L(`Tình huống ${item.test.sjt}% · Hành vi thực tế ${item.test.freq}%`, `Scenarios ${item.test.sjt}% · Real behaviour ${item.test.freq}%`)}</span>
            {item.test.validity === 'low' && <span className="badge badge-warn"><AlertTriangle size={11} /> {L('Câu trả lời hơi "hoàn hảo" — nên nhờ người khác xác nhận', 'Answers look too perfect — ask someone to confirm')}</span>}
            <Link to="/assessment?kind=soft" className="btn btn-ghost btn-sm">{L('Làm lại bài test', 'Retake the test')} <ArrowRight size={13} /></Link>
          </div> : <>
            <Link to="/assessment?kind=soft" className="btn btn-secondary btn-sm"><ClipboardList size={14} /> {L('Làm bài test tình huống (khuyên dùng)', 'Take the scenario test (recommended)')}</Link>
            <span className="tiny muted">{L('Hoặc tự chấm tạm thời:', 'Or a temporary self rating:')}</span>
            <RatingScale name={L('Tự đánh giá', 'Self rating')} value={draft.self} onChange={set('self')} compact />
          </>}
        </div>
        <div className="soft-section">
          <span className="label"><span className="step">2</span> {L('Người đã làm việc với bạn chấm', 'Rating from someone who worked with you')}</span>
          <div className="row wrap" style={{ gap: 8 }}>
            <select value={draft.verifier} onChange={(e) => set('verifier')(e.target.value)} aria-label={L('Vai trò người xác nhận', 'Verifier role')}>{VERIFIERS.map(([v, vi, en]) => <option key={v} value={v}>{L(vi, en)}</option>)}</select>
            <input value={draft.verifierName} maxLength={60} onChange={(e) => set('verifierName')(e.target.value)} placeholder={L('Tên (không bắt buộc)', 'Name (optional)')} style={{ flex: '1 1 140px' }} />
          </div>
          <RatingScale name={L('Người khác chấm', 'Rating by others')} value={draft.peer} onChange={set('peer')} tone="navy" compact />
          <button type="button" className="btn btn-ghost btn-sm" onClick={copy}><ClipboardCopy size={13} /> {copied ? L('Đã sao chép lời nhờ!', 'Request copied!') : L('Sao chép lời nhờ đánh giá', 'Copy rating request')}</button>
        </div>
        <div className="soft-section">
          <span className="label"><span className="step">3</span> {L('Hành vi bạn đã làm được (+3 mỗi mục)', 'Behaviours you show (+3 each)')}</span>
          <div className="checks">{item.indicators.map((x, i) => <label key={x.en} className={`check ${draft.indicators[i] ? 'on' : ''}`}>
            <input type="checkbox" checked={Boolean(draft.indicators[i])} onChange={() => setDraft((d) => ({ ...d, indicators: d.indicators.map((v, j) => (j === i ? !v : v)) }))} /><span>{pick(x)}</span>
          </label>)}</div>
        </div>
        <div className="soft-section">
          <span className="label"><span className="step">4</span> {L('Minh chứng cụ thể (+4 khi từ 30 ký tự)', 'Concrete evidence (+4 from 30 characters)')}</span>
          <textarea rows={2} maxLength={600} value={draft.evidence} onChange={(e) => set('evidence')(e.target.value)} placeholder={L('VD: Điều phối nhóm 4 người làm đồ án Web, chia việc trên Trello, nộp đúng hạn.', 'e.g. Coordinated a 4-person web project on Trello and delivered on time.')} />
          <span className="tiny muted">{L(`Nhiệm vụ kỹ năng mềm đã làm: ${item.completedTasks} (+3 mỗi nhiệm vụ, tối đa 9)`, `Soft-skill tasks completed: ${item.completedTasks} (+3 each, max 9)`)}</span>
        </div>
        <Notice type={notice?.type}>{notice?.text}</Notice>
        <div className="row between wrap">
          <span className="tiny muted">{L('Gợi ý luyện tập:', 'Practice ideas:')} {item.tasks.slice(0, 2).map((x) => t(x)).join(' · ')}</span>
          <button type="button" className="btn btn-primary btn-sm" disabled={saving || !dirty} onClick={save}><Save size={14} /> {saving ? L('Đang lưu…', 'Saving…') : L('Lưu', 'Save')}</button>
        </div>
      </div>
    </Collapse>
  </motion.div>;
}

// Soft skills cannot be judged by AI from text: four sources are combined and labelled by confidence.
export default function SoftSkills({ plan }) {
  const { L } = useLanguage();
  const [openSkill, setOpenSkill] = useState(null);
  const soft = plan.soft;
  return <div className="stack">
    <div className="test-cta">
      <span className="test-cta-icon"><ClipboardList size={20} /></span>
      <div className="stack-sm">
        <b>{soft.testedCount ? L(`Đã làm bài test kỹ năng mềm (${soft.testedCount}/${soft.total} kỹ năng)`, `Soft-skill test done (${soft.testedCount}/${soft.total} skills)`) : L('Đo kỹ năng mềm bằng bài test tình huống', 'Measure soft skills with a scenario test')}</b>
        <span className="small">{L('24 tình huống thực tế + 16 câu về việc bạn đã thực sự làm trong 3 tháng qua, khoảng 8 phút. Chính xác hơn tự chấm vì không có đáp án "đẹp" rõ ràng; người khác xác nhận vẫn được tính 60%.', '24 realistic scenarios + 16 questions about what you actually did in the last 3 months, about 8 minutes. More accurate than self-rating; a rating from someone else still counts 60%.')}</span>
        <div className="sources">
          <span><ClipboardList size={13} /> {L('Bài test · 40%', 'Test · 40%')}</span>
          <span><UserCheck size={13} /> {L('Người khác chấm · 60%', 'Others’ rating · 60%')}</span>
          <span><Users size={13} /> {L('Checklist hành vi', 'Behaviour checklist')}</span>
          <span><HeartHandshake size={13} /> {L('Minh chứng + nhiệm vụ', 'Evidence + tasks')}</span>
        </div>
      </div>
      <Link to="/assessment?kind=soft" className="btn btn-primary">{soft.testedCount ? L('Làm lại', 'Retake') : L('Bắt đầu test', 'Start the test')} <ArrowRight size={15} /></Link>
    </div>
    <div className="kpis">
      <div className="kpi"><span>{L('Điểm trung bình', 'Average')}</span><b className="num">{soft.average ?? '—'}</b></div>
      <div className="kpi"><span>{L('Đã đánh giá', 'Assessed')}</span><b className="num">{soft.assessedCount}/{soft.total}</b></div>
      <div className="kpi"><span>{L('Có người xác nhận', 'Confirmed')}</span><b className="num">{soft.verifiedCount}</b></div>
    </div>
    <div className="soft-grid">
      {soft.items.map((item, i) => <SoftCard key={item.skill} item={item} index={i} open={openSkill === item.skill} onToggle={() => setOpenSkill((s) => (s === item.skill ? null : item.skill))} />)}
    </div>
  </div>;
}
