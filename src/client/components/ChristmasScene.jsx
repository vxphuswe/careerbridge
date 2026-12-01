import { useReducedMotion } from 'framer-motion';

// Christmas night on the sign-in page: moonlit snowfall with real six-armed snowflakes, Santa's
// sleigh pulled by reindeer across the moon, a snowman, a lit tree, garland lights on the bridge
// and a student in a Santa hat crossing from campus to the city. SVG + CSS (see app.css "xmas").
const rnd = (i, n) => ((Math.sin((i + 1) * 12.9898 + n * 78.233) * 43758.5453) % 1 + 1) % 1;
const STARS = Array.from({ length: 46 }, (_, i) => ({ x: rnd(i, 1) * 600, y: rnd(i, 2) * 360, r: 0.5 + rnd(i, 3) * 1.2, d: rnd(i, 4) * 5 }));
// Three depths of snow: far (small, blurred, slow), middle, near (big crystals that turn).
const SNOW = [
  ...Array.from({ length: 34 }, (_, i) => ({ layer: 'far', x: rnd(i, 5) * 640 - 20, size: 1 + rnd(i, 6) * 1.2, dur: 16 + rnd(i, 7) * 8, delay: -rnd(i, 8) * 24, sway: 6 + rnd(i, 9) * 8 })),
  ...Array.from({ length: 26 }, (_, i) => ({ layer: 'mid', x: rnd(i + 50, 5) * 640 - 20, size: 1.8 + rnd(i + 50, 6) * 1.6, dur: 11 + rnd(i + 50, 7) * 6, delay: -rnd(i + 50, 8) * 17, sway: 10 + rnd(i + 50, 9) * 12 })),
  ...Array.from({ length: 12 }, (_, i) => ({ layer: 'near', x: rnd(i + 90, 5) * 640 - 20, size: 7 + rnd(i + 90, 6) * 7, dur: 9 + rnd(i + 90, 7) * 5, delay: -rnd(i + 90, 8) * 14, sway: 16 + rnd(i + 90, 9) * 16 }))
];
const quad = (p0, p1, p2, t) => (1 - t) * (1 - t) * p0 + 2 * t * (1 - t) * p1 + t * t * p2;
const yAt = ([x0, y0], [x1, y1], [x2, y2], x) => {
  let lo = 0; let hi = 1;
  for (let i = 0; i < 30; i += 1) { const mid = (lo + hi) / 2; if (quad(x0, x1, x2, mid) < x) lo = mid; else hi = mid; }
  return quad(y0, y1, y2, lo);
};
// Bridge geometry: deck from the campus cliff (y 470) to the city cliff (y 456); towers sit on the deck.
const DECK = [[140, 470], [300, 450], [458, 456]];
const T1 = 212; const T2 = 388;
const deckY = (x) => yAt(...DECK, x);
const TOP1 = deckY(T1) - 104; const TOP2 = deckY(T2) - 104;
const MID = deckY(300) - 22; // lowest point of the main cable, just above the deck (y grows downwards)
const CABLE = [[T1, TOP1], [300, 2 * MID - (TOP1 + TOP2) / 2], [T2, TOP2]];
const cableY = (x) => yAt(...CABLE, x);
const HANGERS = Array.from({ length: 9 }, (_, i) => T1 + 18 + i * 17.5).map((x) => ({ x, y1: cableY(x), y2: deckY(x) - 3 }));
const BULBS = Array.from({ length: 15 }, (_, i) => T1 + 8 + i * 11.2).map((x, i) => ({ x, y: cableY(x) + 3, c: ['#ff4d5e', '#ffd166', '#4ade80', '#60c5ff'][i % 4], d: (i % 4) * 0.4 }));
const WINDOWS = [];
[[466, 340, 6], [512, 300, 8], [560, 356, 5]].forEach(([x, top, rows], b) => {
  for (let r = 0; r < rows; r += 1) for (let c = 0; c < 3; c += 1) WINDOWS.push({ x: x + 5 + c * 11, y: top + 12 + r * 15, d: ((b * 7 + r * 3 + c * 5) % 11) * 0.6, lit: (b + r + c) % 4 !== 0 });
});

function Reindeer({ x, nose = false, delay = 0 }) {
  return <g transform={`translate(${x} 0)`}>
    <g className="xm-gallop" style={{ animationDelay: `${delay}s` }}>
      <path d="M-8 4 l-3 8 M-4 5 l-1 8 M6 4 l3 8 M9 3 l4 7" stroke="#5b3a1f" strokeWidth="1.8" strokeLinecap="round" />
    </g>
    <ellipse cx="0" cy="0" rx="12" ry="5.5" fill="#8a5a2e" />
    <ellipse cx="2" cy="1.5" rx="7" ry="3" fill="#a87443" />
    <path d="M10 -2 q6 -6 9 -9" stroke="#8a5a2e" strokeWidth="4" strokeLinecap="round" />
    <ellipse cx="-12.5" cy="-1" rx="1.8" ry="3" fill="#6d4423" />
    <g transform="translate(-14 -7)">
      <ellipse cx="0" cy="0" rx="5" ry="3.6" fill="#8a5a2e" />
      <circle cx="-4.6" cy="0.8" r={nose ? 1.9 : 1.2} fill={nose ? '#ff3b3b' : '#3b2412'} className={nose ? 'xm-nose' : ''} />
      <path d="M1 -3 l3 -6 m-1.6 3 l3 -1 M-1 -3 l-1 -6 m0.4 3 l-2.6 -1" stroke="#d9c3a5" strokeWidth="1.1" strokeLinecap="round" fill="none" />
    </g>
  </g>;
}

export function Santa() {
  return <g>
    {/* reins */}
    <path d="M58 6 C40 4, 20 4, -4 -6" stroke="#e9d9b8" strokeWidth="0.9" fill="none" opacity=".8" />
    <path d="M58 8 C38 10, 12 8, -38 -6" stroke="#e9d9b8" strokeWidth="0.9" fill="none" opacity=".7" />
    <Reindeer x={0} delay={0.1} />
    <Reindeer x={-34} delay={0.25} />
    <Reindeer x={-68} nose delay={0} />
    {/* sleigh */}
    <g transform="translate(66 0)">
      <path d="M-10 14 Q-6 20 6 20 H34 Q42 20 44 13" stroke="#f2c14e" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      <path d="M-8 12 Q-10 -2 2 -2 H22 Q30 -14 38 -10 Q42 8 30 13 Z" fill="#c8102e" />
      <path d="M-8 12 Q-10 -2 2 -2 H22" stroke="#f2c14e" strokeWidth="1.6" fill="none" />
      {/* sack of presents */}
      <path d="M22 -2 Q20 -18 30 -20 Q40 -18 38 -4 Z" fill="#7a5230" />
      <rect x="25" y="-27" width="8" height="8" rx="1" fill="#4ade80" /><rect x="28" y="-27" width="2" height="8" fill="#ffd166" />
      {/* Santa */}
      <path d="M2 -2 Q2 -16 12 -16 Q20 -16 20 -2 Z" fill="#d61f2c" />
      <rect x="2" y="-6" width="18" height="3" fill="#fff" />
      <circle cx="10" cy="-19" r="5" fill="#f6caa4" />
      <path d="M5 -18 Q10 -8 15 -18 Q12 -14 10 -14 Q8 -14 5 -18 Z" fill="#fff" />
      <path d="M5 -21 Q9 -31 18 -28 L15 -21 Z" fill="#d61f2c" />
      <circle cx="18.5" cy="-28.5" r="2" fill="#fff" />
      <rect x="4.5" y="-22.5" width="12" height="2.6" rx="1.3" fill="#fff" />
      <path className="xm-wave" d="M18 -10 q6 -6 10 -12" stroke="#d61f2c" strokeWidth="3.2" strokeLinecap="round" fill="none" />
    </g>
    {/* sparkle trail */}
    {[0, 1, 2, 3, 4, 5].map((i) => <circle key={i} className="xm-trail" cx={116 + i * 12} cy={10 + (i % 2) * 4} r={1.6 - i * 0.18} fill="#ffe8a3" style={{ animationDelay: `${i * 0.12}s` }} />)}
  </g>;
}

function Snowman({ x, y }) {
  return <g transform={`translate(${x} ${y})`}>
    <ellipse cx="0" cy="0" rx="20" ry="4" fill="#0b1430" opacity=".35" />
    <circle cx="0" cy="-15" r="15" fill="url(#xm-snowball)" />
    <circle cx="0" cy="-38" r="11" fill="url(#xm-snowball)" />
    <circle cx="0" cy="-56" r="8" fill="url(#xm-snowball)" />
    {[-42, -35, -28].map((cy) => <circle key={cy} cx="0" cy={cy + 2} r="1.4" fill="#1f2937" />)}
    <circle cx="-3" cy="-58" r="1.2" fill="#1f2937" /><circle cx="3" cy="-58" r="1.2" fill="#1f2937" />
    <path d="M0 -55 l9 2 -9 1.6 z" fill="#f97316" />
    <path d="M-3.5 -52 q3.5 2.4 7 0" stroke="#1f2937" strokeWidth="1" fill="none" strokeLinecap="round" />
    <path d="M-8 -49 q8 4 16 0 l-1 3 q-7 3 -14 0 z" fill="#d61f2c" /><rect x="3" y="-48" width="4" height="10" rx="1.5" fill="#b4182d" />
    <rect x="-8" y="-66" width="16" height="3" rx="1" fill="#1f2937" /><rect x="-5.5" y="-76" width="11" height="11" rx="1.5" fill="#1f2937" /><rect x="-5.5" y="-69" width="11" height="2.4" fill="#d61f2c" />
    <path d="M-10 -40 l-14 -9 m6 4 l-3 -6" stroke="#5b3a1f" strokeWidth="1.6" strokeLinecap="round" fill="none" />
    <g className="xm-arm"><path d="M10 -40 l13 -11 m-6 5 l4 -6" stroke="#5b3a1f" strokeWidth="1.6" strokeLinecap="round" fill="none" /></g>
  </g>;
}

export default function ChristmasScene() {
  const reduce = useReducedMotion();
  return <svg className={`scene xmas ${reduce ? 'still' : ''}`} viewBox="0 0 600 760" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <defs>
      <linearGradient id="xm-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#040817" /><stop offset="45%" stopColor="#0b1838" /><stop offset="75%" stopColor="#16305f" /><stop offset="100%" stopColor="#2c4e86" /></linearGradient>
      <radialGradient id="xm-moonglow"><stop offset="0%" stopColor="#dfeaff" stopOpacity=".5" /><stop offset="100%" stopColor="#dfeaff" stopOpacity="0" /></radialGradient>
      <radialGradient id="xm-moon" cx="40%" cy="38%"><stop offset="0%" stopColor="#fffdf5" /><stop offset="100%" stopColor="#d9dccf" /></radialGradient>
      <linearGradient id="xm-snowcap" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#ffffff" /><stop offset="100%" stopColor="#bfd0ec" /></linearGradient>
      <radialGradient id="xm-snowball" cx="35%" cy="30%"><stop offset="0%" stopColor="#ffffff" /><stop offset="100%" stopColor="#c4d3ee" /></radialGradient>
      <linearGradient id="xm-cliff" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#15244a" /><stop offset="100%" stopColor="#060c22" /></linearGradient>
      <linearGradient id="xm-lake" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#1d3768" /><stop offset="100%" stopColor="#081230" /></linearGradient>
      <linearGradient id="xm-aurora" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stopColor="#34d399" stopOpacity="0" /><stop offset="40%" stopColor="#34d399" stopOpacity=".22" /><stop offset="70%" stopColor="#60a5fa" stopOpacity=".18" /><stop offset="100%" stopColor="#a78bfa" stopOpacity="0" /></linearGradient>
      <filter id="xm-blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="1.2" /></filter>
      <filter id="xm-glow" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="2.4" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
      {/* A six-armed snow crystal, 20 units across */}
      <g id="xm-flake">
        {[0, 60, 120].map((r) => <g key={r} transform={`rotate(${r})`}><line x1="0" y1="-10" x2="0" y2="10" /><path d="M0 -6 l-3 -3 M0 -6 l3 -3 M0 6 l-3 3 M0 6 l3 3 M0 -2.6 l-2 -1.6 M0 -2.6 l2 -1.6 M0 2.6 l-2 1.6 M0 2.6 l2 1.6" /></g>)}
      </g>
    </defs>

    <rect width="600" height="760" fill="url(#xm-sky)" />
    <path className="xm-aurora" d="M-40 170 C 80 110, 200 210, 320 150 S 540 120, 660 170 L660 220 C 540 170, 420 240, 300 200 S 80 170, -40 220 Z" fill="url(#xm-aurora)" />
    {STARS.map((s, i) => <circle key={i} className="sc-star" cx={s.x} cy={s.y} r={s.r} style={{ animationDelay: `${s.d}s` }} />)}

    {/* Moon */}
    <circle cx="440" cy="292" r="120" fill="url(#xm-moonglow)" />
    <circle cx="440" cy="292" r="40" fill="url(#xm-moon)" />
    <circle cx="426" cy="282" r="7" fill="#cfd2c4" opacity=".6" /><circle cx="454" cy="306" r="5" fill="#cfd2c4" opacity=".55" /><circle cx="450" cy="274" r="3" fill="#cfd2c4" opacity=".5" />

    {/* Santa's sleigh crosses the sky in front of the moon */}
    {!reduce && <g className="xm-santa"><g className="xm-bob"><Santa /></g></g>}
    {reduce && <g transform="translate(330 280) scale(.9)"><Santa /></g>}

    {/* Snowy mountains far away */}
    <path d="M0 470 L70 400 L110 430 L170 360 L230 425 L280 395 L350 440 L410 380 L470 430 L530 390 L600 440 V520 H0 Z" fill="#20386a" />
    <path d="M170 360 L150 383 L162 380 L170 390 L180 378 L192 384 Z M410 380 L392 402 L404 398 L412 408 L420 396 L432 401 Z M70 400 L56 415 L68 413 L74 420 L84 412 Z" fill="#dbe6fb" opacity=".85" />

    {/* Frozen lake with the moon's reflection */}
    <rect y="560" width="600" height="200" fill="url(#xm-lake)" />
    {[592, 616, 646, 684].map((y, i) => <path key={y} className="sc-wave" style={{ animationDelay: `${-i * 1.4}s` }} d={`M${-30 + i * 20} ${y} h70 m50 0 h40 m60 0 h120 m40 0 h60 m50 0 h80`} stroke="#cfe3ff" strokeOpacity={0.28 - i * 0.05} strokeWidth="1.6" strokeLinecap="round" />)}

    {/* Campus cliff, snow, campus building, snowman */}
    <path d="M0 470 L146 470 Q164 480 168 520 L160 600 L174 760 H0 Z" fill="url(#xm-cliff)" />
    <path d="M0 466 L146 466 Q162 470 168 486 Q150 478 126 483 Q100 477 70 484 Q40 478 18 485 Q8 482 0 486 Z" fill="url(#xm-snowcap)" />
    <g transform="translate(14 384)">
      <path d="M0 26 L58 0 L116 26 Z" fill="#e9e4f2" />
      <path d="M2 25 L58 -1 L114 25 L106 25 L58 4 L10 25 Z" fill="#fff" />
      <rect x="6" y="26" width="104" height="6" fill="#e9e4f2" />
      {[14, 33, 52, 71, 90].map((x) => <rect key={x} x={x} y="34" width="9" height="40" rx="2" fill="#d6cfe6" />)}
      <rect x="0" y="74" width="116" height="10" rx="2" fill="#e9e4f2" />
      <rect x="0" y="72" width="116" height="3" rx="1.5" fill="#fff" />
      {/* wreath */}
      <circle cx="58" cy="16" r="6" fill="none" stroke="#1f7a4d" strokeWidth="3" /><circle cx="58" cy="21" r="1.6" fill="#d61f2c" />
    </g>
    <Snowman x={126} y={470} />

    {/* City cliff, snowy roofs, lit windows, Christmas tree */}
    <path d="M600 456 L440 456 Q420 468 418 512 L428 600 L414 760 H600 Z" fill="url(#xm-cliff)" />
    <rect x="466" y="340" width="38" height="117" rx="3" fill="#1b2a52" />
    <rect x="512" y="300" width="42" height="157" rx="3" fill="#22336a" />
    <rect x="560" y="356" width="38" height="101" rx="3" fill="#1b2a52" />
    {[[466, 340, 38], [512, 300, 42], [560, 356, 38]].map(([x, y, w]) => <path key={x} d={`M${x - 2} ${y + 2} q${w / 2} -7 ${w + 4} 0 v3 q-${w / 2 + 2} -4 -${w + 4} 0 z`} fill="#fff" />)}
    <rect x="530" y="286" width="6" height="16" fill="#22336a" /><circle cx="533" cy="284" r="3" fill="#ff4d5e" className="sc-lamp" />
    {WINDOWS.map((w, i) => <rect key={i} className={w.lit ? 'xm-window' : ''} x={w.x} y={w.y} width="7" height="8" rx="1" fill={w.lit ? '#ffd68a' : '#33467a'} style={{ animationDelay: `${w.d}s` }} />)}
    <path d="M600 452 L440 452 Q426 458 421 474 Q446 465 476 470 Q520 462 560 468 Q584 465 600 469 Z" fill="url(#xm-snowcap)" />
    <g transform="translate(490 456)">
      <rect x="-3" y="-8" width="6" height="8" fill="#5b3a29" />
      <path d="M0 -62 L18 -30 L10 -30 L22 -8 L-22 -8 L-10 -30 L-18 -30 Z" fill="#17603c" />
      <path d="M0 -62 L18 -30 L12 -32 L0 -50 Z M-22 -8 L-10 -30 L-6 -24 L-16 -10 Z" fill="#fff" opacity=".85" />
      {[[-8, -14], [8, -18], [-4, -26], [6, -34], [-2, -42], [12, -12], [-14, -12], [2, -20]].map(([x, y], k) => <circle key={k} className="sc-bulb" cx={x} cy={y} r="1.8" fill={['#ffd166', '#ff4d5e', '#60c5ff', '#4ade80'][k % 4]} filter="url(#xm-glow)" style={{ animationDelay: `${k * 0.3}s` }} />)}
      <path className="xm-star" d="M0 -70 l2.4 5 5.4 .6 -4 3.7 1.1 5.4 L0 -58.1 -4.9 -55.3 -3.8 -60.7 -7.8 -64.4 -2.4 -65z" fill="#ffd166" filter="url(#xm-glow)" />
    </g>

    {/* Bridge: towers on the deck, cable, hangers, garland lights, snowy deck */}
    <g className="xm-bridge">
      {[[T1, TOP1], [T2, TOP2]].map(([x, top]) => <g key={x}>
        <rect x={x - 5} y={top} width="10" height={deckY(x) - top + 14} rx="2" fill="#e5e9f3" />
        <rect x={x - 6} y={top + 24} width="12" height="4" fill="#c9d2e6" /><rect x={x - 6} y={top + 60} width="12" height="4" fill="#c9d2e6" />
        <path d={`M${x - 7} ${top + 1} q7 -7 14 0 z`} fill="#fff" />
      </g>)}
      <path className="sc-draw" d={`M${DECK[0][0] + 8} ${DECK[0][1] - 2} L${T1} ${TOP1} Q${CABLE[1][0]} ${CABLE[1][1]} ${T2} ${TOP2} L${DECK[2][0] - 8} ${DECK[2][1] - 2}`} fill="none" stroke="#f3c7d6" strokeWidth="2.4" />
      {HANGERS.map((h, i) => <line key={h.x} className="sc-draw sc-hanger" style={{ animationDelay: `${1.2 + i * 0.07}s` }} x1={h.x} y1={h.y1} x2={h.x} y2={h.y2} stroke="#f3c7d6" strokeWidth="1.1" strokeOpacity=".75" />)}
      <path id="xm-deck" d={`M${DECK[0][0]} ${DECK[0][1]} Q${DECK[1][0]} ${DECK[1][1]} ${DECK[2][0]} ${DECK[2][1]}`} fill="none" stroke="#dfe6f3" strokeWidth="7" strokeLinecap="round" className="sc-draw sc-deck" />
      <path d={`M${DECK[0][0]} ${DECK[0][1] - 3} Q${DECK[1][0]} ${DECK[1][1] - 3} ${DECK[2][0]} ${DECK[2][1] - 3}`} fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" className="sc-draw sc-deck" />
      {BULBS.map((b) => <circle key={b.x} className="sc-bulb" cx={b.x} cy={b.y} r="2.3" fill={b.c} filter="url(#xm-glow)" style={{ animationDelay: `${b.d}s` }} />)}
    </g>

    {/* The student, in a Santa hat, walks across and fades in and out at each end */}
    {!reduce && <g>
      <animateMotion dur="12s" begin="2.4s" repeatCount="indefinite" keyPoints="0.06;0.94" keyTimes="0;1" calcMode="linear"><mpath href="#xm-deck" /></animateMotion>
      <animate attributeName="opacity" dur="12s" begin="2.4s" repeatCount="indefinite" values="0;1;1;0" keyTimes="0;0.08;0.9;1" />
      <g transform="translate(0 -4)" opacity="1">
        <line className="sc-leg sc-leg-a" x1="0" y1="-12" x2="0" y2="0" stroke="#0c1532" strokeWidth="3" strokeLinecap="round" />
        <line className="sc-leg sc-leg-b" x1="0" y1="-12" x2="0" y2="0" stroke="#0c1532" strokeWidth="3" strokeLinecap="round" />
        <rect x="-4" y="-25" width="8" height="14" rx="3.5" fill="#a3264c" />
        <rect x="-8" y="-24" width="5" height="10" rx="2" fill="#ffc58a" />
        <rect x="-4.6" y="-26" width="9.2" height="3" rx="1.4" fill="#1f7a4d" />
        <circle cx="0" cy="-30" r="4.6" fill="#f6caa4" />
        <path d="M-5 -33 L5 -33 L7 -41 Z" fill="#e11d2e" /><circle cx="7.5" cy="-41" r="1.8" fill="#fff" /><rect x="-5.5" y="-34" width="11" height="2.6" rx="1.3" fill="#fff" />
      </g>
    </g>}

    {/* Snowfall in three depths */}
    {!reduce && SNOW.map((f, i) => <g key={i} className={`xm-fall ${f.layer}`} style={{ animationDuration: `${f.dur}s`, animationDelay: `${f.delay}s` }}>
      <g className="xm-sway" style={{ animationDuration: `${3 + (i % 4)}s`, '--sway': `${f.sway}px` }}>
        {f.layer === 'near'
          ? <g transform={`translate(${f.x} -20)`}><g className="xm-spin" style={{ animationDuration: `${8 + (i % 5) * 2}s` }}><use href="#xm-flake" transform={`scale(${f.size / 20})`} className="xm-crystal" /></g></g>
          : <circle cx={f.x} cy="-10" r={f.size} className="xm-dot" filter={f.layer === 'far' ? 'url(#xm-blur)' : undefined} />}
      </g>
    </g>)}
  </svg>;
}
