import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { X } from 'lucide-react';
import { useLanguage } from '../i18n';
import { useSeason } from '../lib/season';
import { randomQuote } from '../lib/quotes';
import { Santa } from './ChristmasScene';

// Now and then during the holidays, a visitor drops a gift into the app: at Christmas Santa's
// sleigh flies across and a present falls, at Tết a red envelope floats down. It opens by itself
// and shows a short motivating line or study tip in Vietnamese and English.
const FIRST_DELAY = 35000;
const BETWEEN = [240000, 360000]; // 4–6 minutes
const MAX_PER_SESSION = 4;

function Gift() {
  return <svg viewBox="0 0 64 64" className="gift-svg" aria-hidden="true">
    <rect x="10" y="28" width="44" height="30" rx="4" fill="#d62839" />
    <rect x="29" y="28" width="6" height="30" fill="#1f7a4d" />
    <g className="gift-lid">
      <rect x="6" y="20" width="52" height="10" rx="3" fill="#b4182d" />
      <rect x="29" y="20" width="6" height="10" fill="#17603c" />
      <path d="M32 20 C22 8, 14 14, 22 20 Z M32 20 C42 8, 50 14, 42 20 Z" fill="#1f7a4d" />
    </g>
  </svg>;
}
function Envelope() {
  return <svg viewBox="0 0 64 64" className="gift-svg" aria-hidden="true">
    <rect x="14" y="10" width="36" height="48" rx="5" fill="#c8102e" />
    <g className="gift-lid"><path d="M14 16 Q32 34 50 16 V14 Q50 10 46 10 H18 Q14 10 14 14 Z" fill="#a30d26" /></g>
    <circle cx="32" cy="30" r="7" fill="#ffd166" /><text x="32" y="34" textAnchor="middle" fontSize="10" fontWeight="800" fill="#c8102e">福</text>
  </svg>;
}

export default function HolidayVisitor() {
  const { season } = useSeason();
  const { L, lang } = useLanguage();
  const reduce = useReducedMotion();
  const [visit, setVisit] = useState(null); // { id, x, phase: 'fly' | 'drop' | 'open', quote }
  const seen = useRef(new Set());
  const count = useRef(0);
  const timers = useRef([]);
  const later = (fn, ms) => { timers.current.push(setTimeout(fn, ms)); };

  const start = useCallback(() => {
    if (document.hidden || count.current >= MAX_PER_SESSION) return;
    count.current += 1;
    const { index, quote } = randomQuote(seen.current);
    seen.current.add(index);
    const id = Date.now();
    const x = 18 + Math.random() * 60; // where the gift lands, % of the width
    const christmas = season?.id === 'christmas';
    setVisit({ id, x, phase: christmas ? 'fly' : 'drop', quote });
    if (christmas) later(() => setVisit((v) => (v?.id === id ? { ...v, phase: 'drop' } : v)), 2600);
    later(() => setVisit((v) => (v?.id === id ? { ...v, phase: 'open' } : v)), christmas ? 4800 : 2600);
    later(() => setVisit((v) => (v?.id === id ? null : v)), christmas ? 17000 : 15000);
  }, [season]);

  useEffect(() => {
    if (!season || reduce) return undefined;
    let next;
    const schedule = (ms) => { next = setTimeout(() => { start(); schedule(BETWEEN[0] + Math.random() * (BETWEEN[1] - BETWEEN[0])); }, ms); };
    schedule(FIRST_DELAY);
    const now = () => { count.current = Math.min(count.current, MAX_PER_SESSION - 1); start(); };
    window.addEventListener('cb:gift', now); // window.dispatchEvent(new Event('cb:gift')) shows one right away
    return () => { window.removeEventListener('cb:gift', now); clearTimeout(next); timers.current.forEach(clearTimeout); timers.current = []; };
  }, [season, reduce, start]);

  if (!season || !visit) return null;
  const christmas = season.id === 'christmas';
  const [emoji, vi, en] = visit.quote;
  return <div className="visitor" aria-live="polite">
    {christmas && visit.phase === 'fly' && <svg className="visitor-santa" viewBox="-110 -45 260 80" aria-hidden="true"><g className="xm-bob"><Santa /></g></svg>}
    <AnimatePresence>
      {visit.phase !== 'fly' && <motion.button type="button" key="gift" className={`visitor-gift ${visit.phase}`} style={{ left: `${visit.x}%` }}
        initial={{ y: '-20vh', rotate: -10 }} animate={{ y: '58vh', rotate: [-10, 8, -6, 0] }} exit={{ opacity: 0, scale: 0.6 }}
        transition={{ y: { duration: 2.1, ease: [0.3, 0.9, 0.5, 1.1] }, rotate: { duration: 2.1 } }}
        onClick={() => setVisit((v) => ({ ...v, phase: 'open' }))} aria-label={L('Mở quà', 'Open the gift')}>
        {christmas ? <Gift /> : <Envelope />}
        {visit.phase === 'drop' && <span className="visitor-chute" aria-hidden="true" />}
      </motion.button>}
    </AnimatePresence>
    <AnimatePresence>
      {visit.phase === 'open' && <motion.div key="card" className="visitor-card" style={{ left: `clamp(16px, calc(${visit.x}% - 150px), calc(100% - 336px))` }}
        initial={{ opacity: 0, y: 20, scale: 0.85 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 10 }} transition={{ type: 'spring', stiffness: 280, damping: 20 }}>
        <span className="visitor-emoji">{emoji}</span>
        <div>
          <small>{christmas ? L('Quà từ ông già Noel', 'A gift from Santa') : L('Lì xì đầu năm', 'A lucky red envelope')}</small>
          <b>{lang === 'vi' ? vi : en}</b>
          <span>{lang === 'vi' ? en : vi}</span>
        </div>
        <button type="button" className="visitor-close" onClick={() => setVisit(null)} aria-label={L('Đóng', 'Close')}><X size={14} /></button>
      </motion.div>}
    </AnimatePresence>
  </div>;
}
