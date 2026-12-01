import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, animate, motion, useReducedMotion } from 'framer-motion';

export const EASE = [0.22, 1, 0.36, 1];
export const spring = { type: 'spring', stiffness: 420, damping: 34, mass: 0.8 };
export const list = { hidden: {}, show: { transition: { staggerChildren: 0.05, delayChildren: 0.04 } } };
export const item = { hidden: { opacity: 0, y: 10 }, show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: EASE } } };

// Smoothly counts from the previous value to the next one.
export function useCountUp(value, { duration = 0.9 } = {}) {
  const reduce = useReducedMotion();
  const target = Number.isFinite(Number(value)) ? Number(value) : 0;
  const [shown, setShown] = useState(reduce ? target : 0);
  const previous = useRef(reduce ? target : 0);
  useEffect(() => {
    if (reduce) { previous.current = target; setShown(target); return undefined; }
    const controls = animate(previous.current, target, { duration, ease: EASE, onUpdate: (v) => { previous.current = v; setShown(v); } });
    return () => controls.stop();
  }, [target, reduce, duration]);
  return Math.round(shown);
}
export function CountUp({ value, prefix = '', suffix = '', duration }) {
  const shown = useCountUp(value, { duration });
  return <span className="num">{prefix}{shown}{suffix}</span>;
}

// Tweens an array of numbers (radar shapes morph instead of jumping).
export function useTweenedArray(target, duration = 0.6) {
  const reduce = useReducedMotion();
  const [shown, setShown] = useState(() => (reduce ? target : target.map(() => 0)));
  const latest = useRef(shown);
  const key = target.join(',');
  useEffect(() => {
    if (reduce) { latest.current = target; setShown(target); return undefined; }
    const from = latest.current.length === target.length ? latest.current : target.map(() => 0);
    const controls = animate(0, 1, { duration, ease: EASE, onUpdate: (p) => { const next = target.map((v, i) => from[i] + ((v || 0) - from[i]) * p); latest.current = next; setShown(next); } });
    return () => controls.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, reduce, duration]);
  return shown;
}

// Animated horizontal progress bar.
export function Bar({ percent = 0, className = '', delay = 0, color }) {
  const reduce = useReducedMotion();
  const safe = Math.max(0, Math.min(100, Number(percent) || 0));
  return <div className={`bar ${className}`} role="presentation"><motion.span style={color ? { background: color } : undefined} initial={reduce ? false : { width: 0 }} animate={{ width: `${safe}%` }} transition={{ duration: 0.8, delay, ease: EASE }} /></div>;
}

// Height animation for accordions; content unmounts after it has closed.
export function Collapse({ open, children }) {
  return <AnimatePresence initial={false}>
    {open && <motion.div key="collapse" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3, ease: EASE }} style={{ overflow: 'hidden' }}>{children}</motion.div>}
  </AnimatePresence>;
}
