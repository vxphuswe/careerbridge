import { motion, useReducedMotion } from 'framer-motion';
import { Flame, Lock, Trophy } from 'lucide-react';
import { useLanguage } from '../i18n';
import { EASE } from '../lib/motion';

const MILESTONES = [3, 7, 14, 30, 60, 100];

// The daily streak: a flame, this week's seven days and the next milestone.
export default function StreakCard({ streak, compact = false }) {
  const { L, lang } = useLanguage();
  const reduce = useReducedMotion();
  if (!streak) return null;
  const { current, best, doneToday, week, next } = streak;
  const prev = [...MILESTONES].reverse().find((m) => m <= current) || 0;
  const toNext = next ? Math.round(((current - prev) / (next - prev)) * 100) : 100;
  const state = doneToday ? 'lit' : current ? 'risk' : 'off';
  const day = (key) => new Date(`${key}T12:00:00`).toLocaleDateString(lang === 'vi' ? 'vi-VN' : 'en-GB', { weekday: 'narrow' });
  return <div className={`streak ${state} ${compact ? 'compact' : ''}`}>
    <div className="streak-main">
      <motion.span className="streak-flame" animate={doneToday && !reduce ? { scale: [1, 1.08, 1], rotate: [0, -3, 3, 0] } : {}} transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}>
        <Flame size={compact ? 26 : 34} />
      </motion.span>
      <div className="streak-text">
        <b className="num">{current} <small>{L('ngày liên tiếp', current === 1 ? 'day in a row' : 'days in a row')}</small></b>
        <span className="small">{doneToday ? L('Hôm nay đã giữ lửa. Hẹn mai nhé!', 'Today counts. See you tomorrow!')
          : current ? L('Chưa học hôm nay — làm 1 nhiệm vụ nhỏ để giữ chuỗi.', 'Not yet today — one small task keeps it going.')
          : L('Học một chút hôm nay để nhóm lửa.', 'Study a little today to light it.')}</span>
      </div>
      <span className="streak-best" title={L('Kỷ lục', 'Best')}><Trophy size={13} /> {best}</span>
    </div>
    <div className="streak-week">{week.map((d, i) => <div key={d.date} className={`streak-day ${d.active ? 'on' : ''} ${d.today ? 'today' : ''}`}>
      <motion.i initial={reduce ? false : { scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: i * 0.04, duration: 0.3, ease: EASE }}>{d.active ? <Flame size={13} /> : null}</motion.i>
      <small>{day(d.date)}</small>
    </div>)}</div>
    {!compact && next && <div className="streak-next">
      <div className="row between"><span className="tiny muted">{L(`Mốc tiếp theo: ${next} ngày`, `Next milestone: ${next} days`)}</span><span className="tiny muted num">{current}/{next}</span></div>
      <div className="bar"><motion.span initial={reduce ? false : { width: 0 }} animate={{ width: `${toNext}%` }} transition={{ duration: 0.8, ease: EASE }} style={{ background: 'linear-gradient(90deg, #f59e0b, #ef4444)' }} /></div>
    </div>}
    {!compact && <div className="streak-badges" aria-label={L('Huy hiệu chuỗi lửa', 'Streak badges')}>
      {MILESTONES.map((m, i) => {
        const got = best >= m;
        return <motion.div key={m} className={`streak-badge ${got ? 'got' : ''} ${m === next ? 'next' : ''}`} title={got ? L(`Đã đạt ${m} ngày`, `${m} days reached`) : L(`Cần ${m} ngày liên tiếp`, `Needs ${m} days in a row`)}
          initial={reduce ? false : { y: 8, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.2 + i * 0.05, duration: 0.35, ease: EASE }}>
          <span>{got ? <Flame size={15} /> : <Lock size={12} />}</span>
          <small className="num">{m}{L(' ngày', 'd')}</small>
        </motion.div>;
      })}
    </div>}
  </div>;
}
