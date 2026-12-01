import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { X } from 'lucide-react';
import { useLanguage } from '../i18n';
import { useSeason } from '../lib/season';
import { randomQuote } from '../lib/quotes';
import { Santa } from './ChristmasScene';
import SnowCanvas from './SnowCanvas';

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
function Chute() {
  return <svg className="visitor-chute" viewBox="0 0 80 74" aria-hidden="true">
    <defs><clipPath id="vc-canopy"><path d="M4 30 Q40 -14 76 30 Q66 24 58 30 Q49 23 40 30 Q31 23 22 30 Q14 24 4 30 Z" /></clipPath></defs>
    <g clipPath="url(#vc-canopy)">{[0, 1, 2, 3, 4].map((i) => <rect key={i} x={4 + i * 14.4} y="0" width="14.4" height="32" fill={['#d62839', '#fff', '#1f7a4d', '#fff', '#d62839'][i]} />)}</g>
    <path d="M4 30 Q40 -14 76 30" fill="none" stroke="rgba(0,0,0,.12)" strokeWidth="1" />
    <path d="M5 30 L36 72 M22 29 L38 72 M40 29 L40 72 M58 29 L42 72 M75 30 L44 72" stroke="#8a6a4a" strokeWidth=".9" opacity=".8" />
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
    // Christmas: snow starts, Santa flies over (3.6 s) and lets go of the present halfway across,
    // it floats down swaying, lands, the lid pops and the quote card appears.
    setVisit({ id, x, phase: christmas ? 'fly' : 'drop', quote, snow: christmas });
    if (christmas) later(() => setVisit((v) => (v?.id === id ? { ...v, phase: 'drop' } : v)), 2200);
    later(() => setVisit((v) => (v?.id === id ? { ...v, phase: 'open' } : v)), christmas ? 5200 : 3000);
    later(() => setVisit((v) => (v?.id === id ? { ...v, snow: false } : v)), 11000);
    later(() => setVisit((v) => (v?.id === id ? null : v)), 18000);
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

  const [snowing, setSnowing] = useState(false);
  useEffect(() => { if (visit?.snow) setSnowing(true); }, [visit?.snow]);

  if (!season) return null;
  const christmas = season.id === 'christmas';
  const snow = snowing && christmas && <SnowCanvas key="snow" active={Boolean(visit?.snow)} density={0.6} tone="light" className="visitor-snow" onIdle={() => setSnowing(false)} />;
  if (!visit) return snow || null;
  const [emoji, vi, en] = visit.quote;
  const close = () => setVisit((v) => (v ? { ...v, phase: 'gone', snow: false } : v));
  const showGift = visit.phase === 'drop' || visit.phase === 'open';
  return <div className="visitor" aria-live="polite">
    {snow}
    {christmas && (visit.phase === 'fly' || visit.phase === 'drop') && <div className="visitor-santa-x" aria-hidden="true"><div className="visitor-santa-y">
      <svg className="visitor-santa" viewBox="-110 -50 270 90"><g className="xm-bob"><Santa /></g></svg>
    </div></div>}
    <AnimatePresence>
      {showGift && <motion.div key="gift-x" className="visitor-gift-x" style={{ left: `${visit.x}%` }}
        initial={{ x: 0 }} animate={visit.phase === 'drop' ? { x: [0, 26, -18, 12, 0] } : { x: 0 }} transition={{ duration: 2.9, ease: 'easeInOut' }} exit={{ opacity: 0, scale: 0.6 }}>
        <motion.button type="button" className={`visitor-gift ${visit.phase}`}
          initial={{ y: '-14vh', rotate: -14 }} animate={{ y: '58vh', rotate: [-14, 10, -7, 4, 0] }}
          transition={{ y: { duration: 2.9, ease: [0.25, 0.6, 0.45, 1] }, rotate: { duration: 2.9, ease: 'easeInOut' } }}
          onClick={() => setVisit((v) => ({ ...v, phase: 'open' }))} aria-label={L('Mở quà', 'Open the gift')}>
          {visit.phase === 'drop' && christmas && <Chute />}
          {christmas ? <Gift /> : <Envelope />}
          {visit.phase === 'open' && <span className="gift-burst" aria-hidden="true">{Array.from({ length: 10 }, (_, i) => <i key={i} style={{ '--a': `${i * 36}deg` }} />)}</span>}
        </motion.button>
      </motion.div>}
    </AnimatePresence>
    <AnimatePresence>
      {visit.phase === 'open' && <motion.div key="card" className="visitor-card" style={{ left: `clamp(16px, calc(${visit.x}% - 160px), calc(100% - 356px))` }}
        initial={{ opacity: 0, y: 24, scale: 0.85 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 10, scale: 0.96 }} transition={{ type: 'spring', stiffness: 260, damping: 22, delay: 0.25 }}>
        <span className="visitor-emoji">{emoji}</span>
        <div>
          <small>{christmas ? L('Quà từ ông già Noel', 'A gift from Santa') : L('Lì xì đầu năm', 'A lucky red envelope')}</small>
          <b>{lang === 'vi' ? vi : en}</b>
          <span>{lang === 'vi' ? en : vi}</span>
        </div>
        <button type="button" className="visitor-close" onClick={close} aria-label={L('Đóng', 'Close')}><X size={14} /></button>
      </motion.div>}
    </AnimatePresence>
  </div>;
}
