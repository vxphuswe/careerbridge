import { useReducedMotion } from 'framer-motion';
import { useSeason } from '../lib/season';
import ChristmasScene from './ChristmasScene';

// Sign-in artwork: at dusk, a bridge draws itself between the campus cliff and the city of first
// jobs, and a student walks across it. Pure SVG + CSS keyframes (see "Auth scene" in app.css).
const STARS = Array.from({ length: 34 }, (_, i) => {
  const r = (n) => ((Math.sin(i * 12.9898 + n * 78.233) * 43758.5453) % 1 + 1) % 1;
  return { x: Math.round(r(1) * 600), y: Math.round(r(2) * 330), s: 0.6 + r(3) * 1.4, d: (r(4) * 5).toFixed(2) };
});
const WINDOWS = [];
[[452, 330, 40, 6], [500, 290, 44, 8], [552, 350, 40, 5]].forEach(([x, top, w, rows], b) => {
  for (let r = 0; r < rows; r += 1) for (let c = 0; c < 3; c += 1) WINDOWS.push({ x: x + 6 + c * 12, y: top + 10 + r * 16, d: ((b * 7 + r * 3 + c * 5) % 11) * 0.55 });
});
// Suspenders hang from the main cable down to the deck (both are quadratic Bézier curves).
const quad = (p0, p1, p2, t) => (1 - t) * (1 - t) * p0 + 2 * t * (1 - t) * p1 + t * t * p2;
const yAt = ([x0, y0], [x1, y1], [x2, y2], x) => {
  let lo = 0; let hi = 1;
  for (let i = 0; i < 30; i += 1) { const mid = (lo + hi) / 2; if (quad(x0, x1, x2, mid) < x) lo = mid; else hi = mid; }
  return quad(y0, y1, y2, lo);
};
const CABLE = [[215, 368], [300, 470], [385, 354]];
const DECK = [[150, 470], [300, 446], [440, 455]];
const SUSPENDERS = [236, 254, 272, 290, 308, 326, 344, 362].map((x) => ({ x, y1: yAt(...CABLE, x), y2: yAt(...DECK, x) - 3 }));

// Sky colours per season: dusk by default, a cold starry night at Christmas, a red-gold dawn at Tết.
const SKY = {
  default: ['#0c1532', '#1b2f5b', '#6d1d40', '#c9586a', '#f2a07b'],
  christmas: ['#050a1f', '#0c1838', '#16295a', '#24407a', '#3b5c97'],
  tet: ['#3a0b1c', '#7d1628', '#c2372d', '#ef7f3a', '#ffcf7a']
};
// Points along the main cable, for Christmas lights and Tết lanterns.
const CABLE_POINTS = [226, 244, 262, 280, 298, 316, 334, 352, 370].map((x) => ({ x, y: yAt(...CABLE, x) }));
const FIREWORKS = [[110, 150, '#ffd166', 0], [470, 120, '#ff7aa2', 1.4], [300, 90, '#9ef0ff', 2.6], [190, 230, '#ffb347', 3.6]];

export default function AuthScene() {
  const reduce = useReducedMotion();
  const { season } = useSeason();
  const id = season?.id || 'default';
  if (id === 'christmas') return <ChristmasScene />;
  const sky = SKY[id] || SKY.default;
  return <svg className={`scene scene-${id} ${reduce ? 'still' : ''}`} viewBox="0 0 600 760" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <defs>
      <linearGradient id="sc-sky" x1="0" y1="0" x2="0" y2="1">
        {[0, 42, 72, 88, 100].map((o, i) => <stop key={o} offset={`${o}%`} stopColor={sky[i]} />)}
      </linearGradient>
      <radialGradient id="sc-sun"><stop offset="0%" stopColor="#fff4d6" /><stop offset="55%" stopColor="#ffc58a" /><stop offset="100%" stopColor="#ff9a76" stopOpacity="0" /></radialGradient>
      <linearGradient id="sc-water" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={id === 'christmas' ? '#1b2f5b' : id === 'tet' ? '#7d1628' : '#3a1f45'} /><stop offset="100%" stopColor={id === 'tet' ? '#2a0814' : '#0c1532'} /></linearGradient>
      <linearGradient id="sc-cliff" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#141f40" /><stop offset="100%" stopColor="#070d22" /></linearGradient>
    </defs>

    <rect width="600" height="760" fill="url(#sc-sky)" />
    {STARS.map((s, i) => <circle key={i} className="sc-star" cx={s.x} cy={s.y} r={s.s} style={{ animationDelay: `${s.d}s` }} />)}

    {/* Rising sun and its glow */}
    {id === 'christmas'
      ? <g className="sc-moon"><circle cx="455" cy="150" r="90" fill="#cfe3ff" opacity=".12" /><circle cx="455" cy="150" r="34" fill="#f4f1e8" /><circle cx="444" cy="142" r="6" fill="#e2ddd0" /><circle cx="466" cy="160" r="4" fill="#e2ddd0" /></g>
      : <g className="sc-sun"><circle cx="300" cy="512" r={id === 'tet' ? 190 : 160} fill="url(#sc-sun)" opacity={id === 'tet' ? 0.85 : 0.7} /><circle cx="300" cy="512" r={id === 'tet' ? 62 : 54} fill={id === 'tet' ? '#ffd27a' : '#ffe7c4'} /></g>}
    {id === 'tet' && !reduce && FIREWORKS.map(([x, y, color, delay]) => <g key={x} className="sc-firework" style={{ animationDelay: `${delay}s`, transformOrigin: `${x}px ${y}px` }}>
      {Array.from({ length: 12 }, (_, k) => { const a = (k / 12) * Math.PI * 2; return <line key={k} x1={x + Math.cos(a) * 6} y1={y + Math.sin(a) * 6} x2={x + Math.cos(a) * 30} y2={y + Math.sin(a) * 30} stroke={color} strokeWidth="2" strokeLinecap="round" />; })}
      <circle cx={x} cy={y} r="3" fill="#fff" />
    </g>)}

    {/* Drifting clouds */}
    <g className="sc-cloud" style={{ animationDuration: '46s' }}><ellipse cx="120" cy="250" rx="70" ry="10" fill="#fff" opacity=".08" /><ellipse cx="150" cy="242" rx="40" ry="9" fill="#fff" opacity=".07" /></g>
    <g className="sc-cloud" style={{ animationDuration: '62s', animationDelay: '-20s' }}><ellipse cx="420" cy="190" rx="90" ry="11" fill="#fff" opacity=".07" /></g>
    <g className="sc-cloud" style={{ animationDuration: '54s', animationDelay: '-35s' }}><ellipse cx="300" cy="420" rx="110" ry="8" fill="#ffd9c7" opacity=".12" /></g>

    {/* Far hills */}
    <path d="M0 520 Q90 470 180 505 T360 495 T600 500 V620 H0 Z" fill={id === 'christmas' ? '#dbe6fb' : id === 'tet' ? '#5a1222' : '#2a1a46'} opacity={id === 'christmas' ? 0.18 : 0.55} />

    {/* Water with moving light */}
    <rect y="600" width="600" height="160" fill="url(#sc-water)" />
    {[628, 652, 680, 712].map((y, i) => <path key={y} className="sc-wave" style={{ animationDelay: `${-i * 1.3}s` }} d={`M${-40 + i * 25} ${y} h60 m40 0 h90 m50 0 h40 m60 0 h110 m40 0 h70 m50 0 h60`} stroke={id === 'christmas' ? '#cfe3ff' : '#ffc58a'} strokeOpacity={0.35 - i * 0.06} strokeWidth="2" strokeLinecap="round" />)}

    {/* Campus cliff */}
    <path d="M0 470 L150 470 Q172 480 176 520 L168 600 L182 760 H0 Z" fill="url(#sc-cliff)" />
    <g transform="translate(28 386)">
      <path d="M0 26 L60 0 L120 26 Z" fill="#e9e4f2" />
      <rect x="6" y="26" width="108" height="6" fill="#e9e4f2" />
      {[14, 34, 54, 74, 94].map((x) => <rect key={x} x={x} y="34" width="9" height="40" rx="2" fill="#d6cfe6" />)}
      <rect x="0" y="74" width="120" height="10" rx="2" fill="#e9e4f2" />
      <circle cx="60" cy="15" r="5" fill="#ffc58a" className="sc-lamp" />
    </g>

    {id === 'christmas' && <g>
      <path d="M0 470 L150 470 Q166 476 172 490 Q150 482 120 486 Q80 480 40 487 Q18 483 0 488 Z" fill="#f4f7ff" />
      <path d="M600 455 L440 455 Q426 462 421 478 Q450 468 490 474 Q540 466 600 472 Z" fill="#f4f7ff" />
      <path d="M28 412 L88 386 L148 412 Z" fill="#f4f7ff" opacity=".9" />
      {/* Pine tree with lights */}
      <g transform="translate(160 404)">
        <rect x="-3" y="58" width="6" height="10" fill="#5b3a29" />
        {[[0, 40, 26], [10, 32, 20], [22, 24, 14]].map(([y, w, h], k) => <path key={k} d={`M0 ${y} L${w / 2} ${y + h + 14} L${-w / 2} ${y + h + 14} Z`} transform={`translate(0 ${4 - k * 2})`} fill="#1f7a4d" />)}
        {[[-8, 44], [7, 40], [-4, 30], [5, 24], [-2, 14], [9, 52], [-12, 54]].map(([x, y], k) => <circle key={k} className="sc-bulb" cx={x} cy={y} r="2" fill={['#ffd166', '#ff5d73', '#7ce0ff'][k % 3]} style={{ animationDelay: `${k * 0.3}s` }} />)}
        <path className="sc-bulb" d="M0 -2 l2.4 5 5.4 .6 -4 3.7 1.1 5.4 L0 9.9 -4.9 12.7 -3.8 7.3 -7.8 3.6 -2.4 3z" fill="#ffd166" />
      </g>
    </g>}
    {id === 'tet' && <g className="sc-peach">
      <path d="M126 470 C120 440, 112 420, 92 404 M114 432 C130 418, 150 414, 166 402 M100 412 C92 396, 96 380, 88 366" stroke="#4a2418" strokeWidth="4" fill="none" strokeLinecap="round" />
      {[[92, 404], [88, 366], [100, 384], [166, 402], [150, 410], [136, 418], [104, 412], [80, 392], [96, 372], [158, 396], [120, 426], [140, 404]].map(([x, y], k) => <g key={k} className="sc-blossom" style={{ animationDelay: `${k * 0.25}s`, transformOrigin: `${x}px ${y}px` }}>
        {[0, 72, 144, 216, 288].map((r) => <ellipse key={r} cx={x} cy={y - 4} rx="2.6" ry="4" fill="#f9a8c4" transform={`rotate(${r} ${x} ${y})`} />)}<circle cx={x} cy={y} r="1.6" fill="#fde68a" />
      </g>)}
    </g>}

    {/* City cliff */}
    <path d="M600 455 L440 455 Q420 466 418 510 L428 600 L414 760 H600 Z" fill="url(#sc-cliff)" />
    <rect x="452" y="330" width="40" height="125" rx="3" fill="#1b2a52" />
    <rect x="500" y="290" width="44" height="165" rx="3" fill="#22336a" />
    <rect x="552" y="350" width="40" height="105" rx="3" fill="#1b2a52" />
    <rect x="519" y="276" width="6" height="16" fill="#22336a" /><circle cx="522" cy="274" r="3" fill="#ff6b8a" className="sc-lamp" />
    {WINDOWS.map((w, i) => <rect key={i} className="sc-window" x={w.x} y={w.y} width="7" height="8" rx="1" style={{ animationDelay: `${w.d}s` }} />)}

    {/* The bridge draws itself */}
    <g className="sc-bridge">
      <rect x="211" y="364" width="8" height="112" rx="2" fill="#e9e4f2" />
      <rect x="381" y="350" width="8" height="112" rx="2" fill="#e9e4f2" />
      <path className="sc-draw" d="M150 470 L215 368 Q300 470 385 354 L440 455" fill="none" stroke="#f3c7d6" strokeWidth="2.5" />
      {SUSPENDERS.map((s, i) => <line key={s.x} className="sc-draw sc-hanger" style={{ animationDelay: `${1.2 + i * 0.08}s` }} x1={s.x} y1={s.y1} x2={s.x} y2={s.y2} stroke="#f3c7d6" strokeWidth="1.2" strokeOpacity=".7" />)}
      <path id="sc-deck" className="sc-draw sc-deck" d="M150 470 Q300 446 440 455" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" />
    </g>

    {id === 'christmas' && CABLE_POINTS.map((p, k) => <circle key={p.x} className="sc-bulb" cx={p.x} cy={p.y + 2} r="2.6" fill={['#ff5d73', '#ffd166', '#5ee08f', '#7ce0ff'][k % 4]} style={{ animationDelay: `${(k % 4) * 0.35}s` }} />)}
    {id === 'tet' && CABLE_POINTS.filter((_, k) => k % 2 === 0).map((p, k) => <g key={p.x} className="sc-lantern" style={{ animationDelay: `${k * 0.4}s`, transformOrigin: `${p.x}px ${p.y}px` }}>
      <line x1={p.x} y1={p.y} x2={p.x} y2={p.y + 10} stroke="#ffd166" strokeWidth="1" />
      <rect x={p.x - 6} y={p.y + 10} width="12" height="14" rx="5" fill="#e11d2e" /><rect x={p.x - 4} y={p.y + 9} width="8" height="2" fill="#ffd166" /><rect x={p.x - 4} y={p.y + 23} width="8" height="2" fill="#ffd166" />
      <line x1={p.x} y1={p.y + 25} x2={p.x} y2={p.y + 31} stroke="#ffd166" strokeWidth="1.2" />
    </g>)}

    {/* A student crossing: from campus to the first job */}
    {!reduce && <g className="sc-walker-wrap">
      <g>
        <animateMotion dur="11s" begin="2.2s" repeatCount="indefinite" keyPoints="0;1;1" keyTimes="0;0.86;1" calcMode="linear"><mpath href="#sc-deck" /></animateMotion>
        <g transform="translate(0 -3)">
          <line className="sc-leg sc-leg-a" x1="0" y1="-12" x2="0" y2="0" stroke="#0c1532" strokeWidth="3" strokeLinecap="round" />
          <line className="sc-leg sc-leg-b" x1="0" y1="-12" x2="0" y2="0" stroke="#0c1532" strokeWidth="3" strokeLinecap="round" />
          <rect x="-4" y="-25" width="8" height="14" rx="3.5" fill="#a3264c" />
          <rect x="-8" y="-24" width="5" height="10" rx="2" fill="#ffc58a" />
          <circle cx="0" cy="-30" r="4.6" fill="#f6caa4" />
          <path d="M-4.6 -31 a4.6 4.6 0 0 1 9.2 0 z" fill="#0c1532" />
          {id === 'christmas' && <><path d="M-5 -33 L5 -33 L7 -41 Z" fill="#e11d2e" /><circle cx="7.5" cy="-41" r="1.8" fill="#fff" /><rect x="-5.5" y="-34" width="11" height="2.6" rx="1.3" fill="#fff" /><rect x="-4" y="-25" width="8" height="2.6" fill="#1f7a4d" /></>}
          {id === 'tet' && <rect x="-4" y="-25" width="8" height="14" rx="3.5" fill="#d61f2c" />}
        </g>
      </g>
    </g>}

    {id === 'christmas' && !reduce && STARS.slice(0, 28).map((s, k) => <circle key={k} className="sc-snow" cx={s.x} cy={-10} r={1 + s.s} style={{ animationDelay: `${-s.d * 2}s`, animationDuration: `${7 + (k % 5)}s` }} />)}

    {/* Birds heading to the city */}
    {id !== 'christmas' && [[0, 300, 0], [1, 330, -3], [2, 285, -6]].map(([i, y, delay]) => <g key={i} className="sc-bird-path" style={{ animationDelay: `${delay}s` }}>
      <path className="sc-bird" d={`M0 ${y} q5 -5 10 0 q5 -5 10 0`} stroke="#0c1532" strokeWidth="1.6" fill="none" strokeLinecap="round" style={{ animationDelay: `${i * 0.2}s` }} />
    </g>)}
  </svg>;
}
