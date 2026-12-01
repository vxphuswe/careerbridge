import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { X } from 'lucide-react';
import { useLanguage } from '../i18n';
import { useSeason } from '../lib/season';

// Celebrations for real achievements: finishing a test, a high score, a streak milestone, a task.
// Anywhere in the app: celebrate({ icon, title, text, big }) — shows confetti and a small card.
export const celebrate = (detail) => window.dispatchEvent(new CustomEvent('cb:celebrate', { detail }));

const COLORS = { default: ['#8b1e3f', '#2b4580', '#17785a', '#f59e0b', '#ec4899'], christmas: ['#d62839', '#1f7a4d', '#ffd166', '#ffffff', '#60c5ff'], tet: ['#c8102e', '#ffd166', '#ffb703', '#ff7aa2', '#ffffff'] };

function Confetti({ seed, season, big }) {
  const pieces = useMemo(() => Array.from({ length: big ? 90 : 55 }, (_, i) => {
    const r = (n) => ((Math.sin((i + 1) * (seed % 97 + 3.1) * 12.9898 + n * 78.233) * 43758.5453) % 1 + 1) % 1;
    const angle = r(1) * Math.PI * 2;
    const dist = 140 + r(2) * (big ? 420 : 280);
    const palette = COLORS[season] || COLORS.default;
    const shape = season === 'christmas' && i % 6 === 0 ? 'flake' : season === 'tet' && i % 7 === 0 ? 'envelope' : i % 3 === 0 ? 'circle' : 'rect';
    return { x: Math.cos(angle) * dist, y: Math.sin(angle) * dist * 0.75 - 120, fall: 260 + r(3) * 320, rot: r(4) * 720 - 360, color: palette[i % palette.length], size: 6 + r(5) * 8, delay: r(6) * 0.15, shape };
  }), [seed, season, big]);
  return <div className="confetti" aria-hidden="true">{pieces.map((p, i) => <span key={i} className={`confetti-piece ${p.shape}`}
    style={{ '--x': `${p.x}px`, '--y': `${p.y}px`, '--fall': `${p.fall}px`, '--rot': `${p.rot}deg`, '--c': p.color, width: p.shape === 'envelope' ? p.size * 1.4 : p.size, height: p.shape === 'rect' ? p.size * 0.45 : p.shape === 'envelope' ? p.size * 1.8 : p.size, animationDelay: `${p.delay}s` }}>{p.shape === 'flake' ? '❄' : null}</span>)}</div>;
}

export default function Celebration() {
  const { L } = useLanguage();
  const { season } = useSeason();
  const reduce = useReducedMotion();
  const [current, setCurrent] = useState(null);
  useEffect(() => {
    let timer;
    const on = (e) => {
      clearTimeout(timer);
      setCurrent({ ...e.detail, seed: Date.now() });
      timer = setTimeout(() => setCurrent(null), e.detail?.big ? 5200 : 3800);
    };
    window.addEventListener('cb:celebrate', on);
    return () => { window.removeEventListener('cb:celebrate', on); clearTimeout(timer); };
  }, []);
  return <AnimatePresence>
    {current && <motion.div className="celebration" key={current.seed} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      {!reduce && <Confetti seed={current.seed} season={season?.id || 'default'} big={current.big} />}
      <motion.div className="celebration-card" role="status" initial={{ scale: 0.6, y: 30, opacity: 0 }} animate={{ scale: 1, y: 0, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} transition={{ type: 'spring', stiffness: 320, damping: 18 }}>
        <motion.span className="celebration-icon" animate={reduce ? undefined : { rotate: [0, -12, 12, -6, 0], scale: [1, 1.2, 1] }} transition={{ duration: 0.9, delay: 0.2 }}>{current.icon || '🎉'}</motion.span>
        <b>{current.title}</b>
        {current.text && <span>{current.text}</span>}
        <button type="button" className="celebration-close" onClick={() => setCurrent(null)} aria-label={L('Đóng', 'Close')}><X size={14} /></button>
      </motion.div>
    </motion.div>}
  </AnimatePresence>;
}
