import { useSeason } from '../lib/season';

// Small seasonal decoration hanging from the top of the dashboard hero:
// glass baubles and a star at Christmas, red lanterns at Tết. Gently swings; nothing to click.
const BAUBLES = [
  { x: 52, len: 34, r: 11, c: ['#ff6b7a', '#c81d33'], d: 0 },
  { x: 58, len: 58, r: 14, c: ['#ffe08a', '#e0a100'], d: 0.6, star: true },
  { x: 64, len: 26, r: 9, c: ['#7fd6a7', '#1f7a4d'], d: 1.1 },
  { x: 69, len: 46, r: 12, c: ['#9cc7ff', '#2b5cb8'], d: 0.3 },
  { x: 74, len: 20, r: 8, c: ['#ff6b7a', '#c81d33'], d: 1.4 }
];

function Bauble({ b, i }) {
  const id = `hb-${i}`;
  return <g className="hero-swing" style={{ transformOrigin: `${b.x}% 0`, animationDelay: `${-b.d}s`, animationDuration: `${3.2 + (i % 3) * 0.6}s` }}>
    <svg x={`${b.x}%`} y="0" overflow="visible">
      <defs><radialGradient id={id} cx="35%" cy="35%" r="70%"><stop offset="0" stopColor="#fff" stopOpacity=".9" /><stop offset=".25" stopColor={b.c[0]} /><stop offset="1" stopColor={b.c[1]} /></radialGradient></defs>
      <line x1="0" y1="0" x2="0" y2={b.len} stroke="rgba(255,255,255,.45)" strokeWidth="1" />
      {b.star
        ? <path transform={`translate(0 ${b.len + b.r}) scale(${b.r / 10})`} d="M0 -10 L2.9 -3.1 10 -3.1 4.3 1.3 6.5 8.5 0 4.2 -6.5 8.5 -4.3 1.3 -10 -3.1 -2.9 -3.1Z" fill={`url(#${id})`} className="hero-twinkle" />
        : <>
          <rect x="-3" y={b.len - 1} width="6" height="5" rx="1" fill="#d9c27a" />
          <circle cx="0" cy={b.len + 4 + b.r} r={b.r} fill={`url(#${id})`} />
          <ellipse cx={-b.r * 0.35} cy={b.len + 4 + b.r * 0.6} rx={b.r * 0.25} ry={b.r * 0.14} fill="#fff" opacity=".7" />
        </>}
    </svg>
  </g>;
}

function Lantern({ x, len, d, i }) {
  return <g className="hero-swing" style={{ transformOrigin: `${x}% 0`, animationDelay: `${-d}s`, animationDuration: `${3.4 + (i % 3) * 0.5}s` }}>
    <svg x={`${x}%`} y="0" overflow="visible">
      <line x1="0" y1="0" x2="0" y2={len} stroke="rgba(255,220,150,.6)" strokeWidth="1" />
      <rect x="-7" y={len} width="14" height="4" rx="1" fill="#ffd166" />
      <ellipse cx="0" cy={len + 17} rx="15" ry="13" fill="#d7263d" />
      <path d={`M-9 ${len + 6} Q0 ${len + 17} -9 ${len + 28} M9 ${len + 6} Q0 ${len + 17} 9 ${len + 28} M0 ${len + 4} V${len + 30}`} stroke="#ffb703" strokeWidth=".9" fill="none" opacity=".7" />
      <rect x="-7" y={len + 29} width="14" height="4" rx="1" fill="#ffd166" />
      <path d={`M-3 ${len + 33} v10 M0 ${len + 33} v12 M3 ${len + 33} v10`} stroke="#ffd166" strokeWidth="1.2" />
    </svg>
  </g>;
}

export default function HeroDecor() {
  const { season } = useSeason();
  if (!season) return null;
  return <svg className="hero-decor" aria-hidden="true" width="100%" height="130">
    {season.id === 'christmas' && <>
      {BAUBLES.map((b, i) => <Bauble key={i} b={b} i={i} />)}
    </>}
    {season.id === 'tet' && [[54, 30, 0], [62, 52, 0.7], [70, 24, 1.2]].map(([x, len, d], i) => <Lantern key={i} x={x} len={len} d={d} i={i} />)}
  </svg>;
}
