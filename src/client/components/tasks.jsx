import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Check, CheckCircle2, Clock3, HeartHandshake, Pause, Play, RotateCcw } from 'lucide-react';
import { api } from '../lib/api';
import { formatCountdown, formatMinutes } from '../lib/format';
import { useLanguage } from '../i18n';
import { usePlan } from '../hooks';
import { Modal, Notice } from './ui';

export function TaskCard({ task, onClick, showDay = false }) {
  const { t, L, lang } = useLanguage();
  const done = task.status === 'completed';
  const live = task.status === 'in_progress';
  return <motion.button layout="position" type="button" className={`task ${done ? 'done' : ''} ${live ? 'live' : ''} ${task.kind === 'soft' ? 'soft' : ''}`} onClick={onClick} whileTap={{ scale: 0.99 }}>
    <span className="task-check">{done ? <Check size={13} strokeWidth={3} /> : live ? <Play size={10} fill="currentColor" /> : null}</span>
    <span className="task-main">
      <span className="task-title">{t(task.title)}</span>
      <span className="task-meta">
        {task.kind === 'soft' && <span className="badge badge-ok"><HeartHandshake size={11} /> {L('Kỹ năng mềm', 'Soft skill')}</span>}
        <span>{t(task.skill)}</span>
        <span><Clock3 size={12} /> {formatMinutes(task.durationMins, lang)}</span>
        {showDay && <span>{L('Ngày', 'Day')} {task.dayNumber}</span>}
      </span>
    </span>
    {live ? <span className="badge badge-wine">{L('Đang làm', 'In progress')}</span> : done ? <span className="badge badge-ok">{L('Xong', 'Done')}</span> : <span className="task-go">{L('Bắt đầu', 'Start')}</span>}
  </motion.button>;
}

function Burst({ label }) {
  const particles = useMemo(() => Array.from({ length: 18 }, (_, i) => {
    const a = (i / 18) * Math.PI * 2; const d = 80 + (i % 3) * 26;
    return { x: Math.cos(a) * d, y: Math.sin(a) * d, color: ['var(--wine)', 'var(--navy)', 'var(--ok)'][i % 3], size: 6 + (i % 3) * 2 };
  }), []);
  return <motion.div className="burst" initial={{ opacity: 0 }} animate={{ opacity: 1 }} role="status">
    {particles.map((p, i) => <motion.span key={i} className="burst-particle" style={{ background: p.color, width: p.size, height: p.size }} initial={{ x: 0, y: 0, scale: 0 }} animate={{ x: p.x, y: p.y, scale: [0, 1.2, 0.3], opacity: [1, 1, 0] }} transition={{ duration: 0.9, ease: 'easeOut' }} />)}
    <motion.span className="burst-check" initial={{ scale: 0.3 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 380, damping: 16 }}><Check size={30} strokeWidth={3} /></motion.span>
    <motion.b initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>{label}</motion.b>
  </motion.div>;
}

// Focus session: start a timer, mark complete (adds practice evidence), or reset.
export function TimerModal({ task: initial, onClose }) {
  const { t, L, lang } = useLanguage();
  const { setPlan } = usePlan();
  const [task, setTask] = useState(initial);
  const [now, setNow] = useState(Date.now());
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [celebrate, setCelebrate] = useState(false);
  const closeTimer = useRef(null);
  useEffect(() => setTask(initial), [initial]);
  useEffect(() => () => clearTimeout(closeTimer.current), []);
  useEffect(() => {
    if (task?.status !== 'in_progress') return undefined;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [task?.status]);
  if (!task) return <Modal open={false} />;
  const total = task.durationMins * 60;
  const elapsed = task.status === 'in_progress' && task.startedAt ? Math.max(0, (now - new Date(task.startedAt).getTime()) / 1000) : 0;
  const remaining = Math.max(0, total - elapsed);
  const pct = task.status === 'completed' ? 1 : Math.min(1, elapsed / total);
  const R = 74; const LEN = 2 * Math.PI * R;
  const act = async (action) => {
    setBusy(true); setError('');
    try {
      const data = await api(`/plan/tasks/${task.id}/${action}`, { method: 'PATCH' });
      setTask(data.task);
      if (data.state) setPlan(data.state);
      if (action === 'complete') { setCelebrate(true); closeTimer.current = setTimeout(() => { setCelebrate(false); onClose(); }, 1300); }
    } catch (err) { setError(t(err.message)); } finally { setBusy(false); }
  };
  return <Modal open={Boolean(initial)} onClose={onClose} title={t(task.title)} size="sm">
    <div className="timer">
      {celebrate && <Burst label={L('Tuyệt vời! +4 điểm minh chứng', 'Great! +4 evidence points')} />}
      <p className="small muted center">{t(task.skill)} · {L('Ngày', 'Day')} {task.dayNumber} · {formatMinutes(task.durationMins, lang)}</p>
      <p className="small center">{t(task.description)}</p>
      <div className="timer-ring">
        <svg viewBox="0 0 180 180"><circle cx="90" cy="90" r={R} className="timer-track" /><circle cx="90" cy="90" r={R} className="timer-arc" strokeDasharray={LEN} strokeDashoffset={LEN * (1 - pct)} transform="rotate(-90 90 90)" /></svg>
        <div className="timer-face">
          {task.status === 'completed' ? <><CheckCircle2 size={30} className="ok-text" /><span>{L('Đã hoàn thành', 'Completed')}</span></>
            : <><b className="num">{formatCountdown(task.status === 'in_progress' ? remaining : total)}</b><span>{task.status === 'in_progress' ? (remaining === 0 ? L('Hết giờ — đánh dấu xong nhé', 'Time is up — mark it done') : L('Đang tập trung', 'Focusing')) : L('Sẵn sàng', 'Ready')}</span></>}
        </div>
      </div>
      <Notice>{error}</Notice>
      <div className="row wrap center-row">
        {task.status === 'todo' && <button type="button" className="btn btn-primary" disabled={busy} onClick={() => act('start')}><Play size={15} /> {L('Bắt đầu tập trung', 'Start focus')}</button>}
        {task.status !== 'completed' && <button type="button" className={`btn ${task.status === 'in_progress' ? 'btn-primary' : 'btn-secondary'}`} disabled={busy} onClick={() => act('complete')}><Check size={15} /> {L('Đánh dấu hoàn thành', 'Mark complete')}</button>}
        {task.status !== 'todo' && <button type="button" className="btn btn-ghost" disabled={busy} onClick={() => act('reset')}>{task.status === 'in_progress' ? <Pause size={15} /> : <RotateCcw size={15} />} {L('Làm lại từ đầu', 'Reset')}</button>}
      </div>
      <p className="tiny muted center">{L('Mỗi nhiệm vụ hoàn thành cộng 4 điểm minh chứng cho kỹ năng (tối đa 20).', 'Each completed task adds 4 evidence points to the skill (max 20).')}</p>
    </div>
  </Modal>;
}
