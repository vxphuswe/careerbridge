import { useMemo } from 'react';
import { useReducedMotion } from 'framer-motion';
import { useSeason } from '../lib/season';
import SnowCanvas from './SnowCanvas';

// Light falling particles for the current season: snow at Christmas, peach-blossom petals at Tết.
// Purely decorative, never catches clicks, and stays off when the OS asks for reduced motion.
const Petal = () => <svg viewBox="0 0 20 20" aria-hidden="true">{[0, 72, 144, 216, 288].map((r) => <ellipse key={r} cx="10" cy="5" rx="3.4" ry="5" fill="#f9a8c4" transform={`rotate(${r} 10 10)`} />)}<circle cx="10" cy="10" r="2.2" fill="#fde68a" /></svg>;

export default function SeasonEffects({ count = 18 }) {
  const { season } = useSeason();
  const reduce = useReducedMotion();
  const items = useMemo(() => Array.from({ length: count }, (_, i) => {
    const r = (n) => ((Math.sin((i + 1) * 91.7 + n * 47.3) * 9301.17) % 1 + 1) % 1;
    return { left: `${(r(1) * 100).toFixed(1)}%`, size: 6 + r(2) * 10, dur: 9 + r(3) * 10, delay: -(r(4) * 18), drift: `${(r(5) * 80 - 40).toFixed(0)}px`, spin: `${Math.round(r(6) * 360)}deg` };
  }), [count]);
  if (!season || reduce) return null;
  if (season.id === 'christmas') return <SnowCanvas density={0.45} tone="light" className="season-snow" />;
  return <div className={`season-fx ${season.id}`} aria-hidden="true">
    {items.map((p, i) => <span key={i} style={{ left: p.left, width: p.size, height: p.size, animationDuration: `${p.dur}s`, animationDelay: `${p.delay}s`, '--drift': p.drift, '--spin': p.spin }}>
      {season.id === 'tet' ? <Petal /> : null}
    </span>)}
  </div>;
}
