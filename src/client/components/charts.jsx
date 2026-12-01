import { useId, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { useLanguage } from '../i18n';
import { EASE, useCountUp, useTweenedArray } from '../lib/motion';
import { formatDate } from '../lib/format';

export const levelColor = (score) => (score === null || score === undefined ? 'var(--line-strong)' : score >= 80 ? 'var(--ok)' : score >= 60 ? 'var(--navy-2)' : score >= 40 ? 'var(--c4)' : 'var(--wine)');

function wrapLabel(text, max = 15) {
  if (text.length <= max || !text.includes(' ')) return [text];
  const words = text.split(' ');
  let best = 1; let bestDiff = Infinity;
  for (let i = 1; i < words.length; i += 1) {
    const diff = Math.abs(words.slice(0, i).join(' ').length - words.slice(i).join(' ').length);
    if (diff < bestDiff) { best = i; bestDiff = diff; }
  }
  return [words.slice(0, best).join(' '), words.slice(best).join(' ')];
}

/** Radar: current level (filled), target (dashed) and optional first assessment (dotted). */
export function RadarChart({ axes = [], values = [], targets = null, baseline = null, labels = null, size = 'md' }) {
  const { t, L } = useLanguage();
  const reduce = useReducedMotion();
  const gid = `rf-${useId().replace(/:/g, '')}`;
  const [hover, setHover] = useState(null);
  const shown = useTweenedArray(values.map((v) => v ?? 0));
  const count = Math.max(3, values.length);
  const c = 180; const radius = size === 'sm' ? 118 : 126;
  const point = (i, r) => { const a = -Math.PI / 2 + (i * Math.PI * 2) / count; return [c + Math.cos(a) * r, c + Math.sin(a) * r]; };
  const ring = (s) => Array.from({ length: count }, (_, i) => point(i, radius * s).join(',')).join(' ');
  const shape = (arr) => arr.map((v, i) => point(i, (radius * Math.max(0, Math.min(100, v || 0))) / 100).join(',')).join(' ');
  const hasBase = Array.isArray(baseline) && baseline.length === values.length && baseline.every(Number.isFinite);
  const hasTarget = Array.isArray(targets) && targets.length === values.length;
  const names = labels || axes.map((a) => t(a));
  if (values.length < 3) return null;
  return <div className="radar">
    <svg viewBox="-60 -18 480 396" role="img" aria-label={L('Biểu đồ radar kỹ năng', 'Skill radar chart')}>
      <defs><linearGradient id={gid} x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="var(--wine)" stopOpacity=".34" /><stop offset="100%" stopColor="var(--navy)" stopOpacity=".2" /></linearGradient></defs>
      {[0.25, 0.5, 0.75, 1].map((s) => <polygon key={s} points={ring(s)} className="radar-grid" />)}
      {values.map((_, i) => { const [x, y] = point(i, radius); return <line key={i} x1={c} y1={c} x2={x} y2={y} className="radar-axis" />; })}
      {hasTarget && <motion.polygon points={shape(targets)} className="radar-target" initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 0.8 }} transition={{ delay: 0.3 }} />}
      {hasBase && <motion.polygon points={shape(baseline)} className="radar-baseline" initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.45 }} />}
      <polygon points={shape(shown)} className="radar-area" style={{ fill: `url(#${gid})` }} />
      {shown.map((v, i) => { const [x, y] = point(i, (radius * Math.max(0, Math.min(100, v || 0))) / 100);
        return <g key={i} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)} onFocus={() => setHover(i)} onBlur={() => setHover(null)} tabIndex={0}>
          <circle cx={x} cy={y} r={14} fill="transparent" />
          <circle cx={x} cy={y} r={hover === i ? 6.5 : 4.5} className="radar-dot" />
        </g>; })}
      {names.map((label, i) => {
        const [x, y] = point(i, radius + 26);
        const anchor = Math.abs(x - c) < 8 ? 'middle' : x > c ? 'start' : 'end';
        const lines = wrapLabel(String(label));
        return <text key={i} x={x} y={y - (lines.length - 1) * 7} textAnchor={anchor} dominantBaseline="middle" className={`radar-label ${hover === i ? 'on' : ''}`}>
          {lines.map((ln, j) => <tspan key={j} x={x} dy={j ? 14 : 0}>{ln}</tspan>)}
        </text>;
      })}
      {hover !== null && (() => { const [x, y] = point(hover, (radius * Math.max(0, Math.min(100, values[hover] || 0))) / 100);
        return <g className="radar-tip" transform={`translate(${Math.min(330, Math.max(30, x))} ${Math.max(16, y - 20)})`}><rect x={-22} y={-14} width={44} height={22} rx={7} /><text textAnchor="middle" y={1}>{Math.round(values[hover] ?? 0)}</text></g>; })()}
    </svg>
    <div className="legend">
      <span><i className="sw area" /> {L('Hiện tại', 'Current')}</span>
      {hasTarget && <span><i className="sw target" /> {L('Mục tiêu', 'Target')}</span>}
      {hasBase && <span><i className="sw base" /> {L('Lần đầu', 'First assessment')}</span>}
    </div>
  </div>;
}

/** Semi-circular gauge for the 0–100 readiness score, with level bands. */
export function Gauge({ value = 0, label, size = 'md' }) {
  const reduce = useReducedMotion();
  const shown = useCountUp(value, { duration: 1.1 });
  const r = 84; const cx = 110; const cy = 104;
  const arc = (from, to) => {
    const a0 = Math.PI * (1 - from / 100); const a1 = Math.PI * (1 - to / 100);
    return `M ${cx + r * Math.cos(a0)} ${cy - r * Math.sin(a0)} A ${r} ${r} 0 0 1 ${cx + r * Math.cos(a1)} ${cy - r * Math.sin(a1)}`;
  };
  const len = Math.PI * r;
  const safe = Math.max(0, Math.min(100, value));
  return <div className={`gauge ${size}`}><div className="gauge-svg">
    <svg viewBox="0 0 220 124" role="img" aria-label={`${Math.round(value)}/100`}>
      {[[0, 39.5, 'var(--wine-soft)'], [40.5, 59.5, '#fbeedd'], [60.5, 79.5, 'var(--navy-soft)'], [80.5, 100, 'var(--ok-soft)']].map(([a, b, col]) => <path key={a} d={arc(a, b)} stroke={col} strokeWidth="16" fill="none" />)}
      <motion.path d={arc(0, 100)} stroke={levelColor(value)} strokeWidth="16" fill="none" strokeLinecap="round" strokeDasharray={len}
        initial={reduce ? false : { strokeDashoffset: len }} animate={{ strokeDashoffset: len * (1 - safe / 100) }} transition={{ duration: 1.1, ease: EASE }} />
      {[40, 60, 80].map((m) => { const a = Math.PI * (1 - m / 100); return <line key={m} x1={cx + (r - 11) * Math.cos(a)} y1={cy - (r - 11) * Math.sin(a)} x2={cx + (r + 11) * Math.cos(a)} y2={cy - (r + 11) * Math.sin(a)} stroke="var(--surface)" strokeWidth="2.5" />; })}
    </svg>
    <div className="gauge-value"><b className="num">{shown}</b><span>/100</span></div></div>
    {label && <span className="gauge-label">{label}</span>}
  </div>;
}

/** Horizontal weighted bars for the six readiness dimensions. */
export function DimBars({ dims = [], highlight = null, compact = false }) {
  const { L, pick } = useLanguage();
  const reduce = useReducedMotion();
  return <div className={`dims ${compact ? 'compact' : ''}`}>
    {dims.map((d, i) => <div key={d.id} className={`dim ${highlight === d.id ? 'hl' : ''}`}>
      <div className="dim-top"><span className="dim-name">{pick(d.label)}{!compact && d.score !== null && <small className={d.score >= 80 ? 'ok-text' : ''}> · {d.score >= 80 ? L('đạt mục tiêu', 'on target') : L(`còn ${80 - d.score} điểm`, `${80 - d.score} to go`)}</small>}</span><b className="num" style={{ color: d.score === null ? 'var(--muted)' : levelColor(d.score) }}>{d.score === null ? L('Chưa có', 'n/a') : d.score}</b></div>
      <div className="dim-track"><motion.span style={{ background: levelColor(d.score) }} initial={reduce ? false : { width: 0 }} animate={{ width: `${d.score ?? 0}%` }} transition={{ duration: 0.8, delay: i * 0.06, ease: EASE }} /><i className="dim-target" style={{ left: '80%' }} /></div>
      {!compact && <small className="muted">{pick(d.hint)}</small>}
    </div>)}
  </div>;
}

/** Line chart of average level over assessments (plus the live value). */
export function Trend({ points = [], height = 170, target = 80 }) {
  const { L, lang } = useLanguage();
  const reduce = useReducedMotion();
  const gid = `tg-${useId().replace(/:/g, '')}`;
  if (points.length < 2) return <div className="trend-empty muted small">{L('Đánh giá lại kỹ năng sau khi luyện tập để thấy đường tiến bộ.', 'Re-assess after practising to see your progress line.')}</div>;
  const W = 520; const H = height; const pad = { l: 30, r: 30, t: 16, b: 26 };
  const x = (i) => pad.l + (i * (W - pad.l - pad.r)) / (points.length - 1);
  const y = (v) => pad.t + (1 - Math.max(0, Math.min(100, v)) / 100) * (H - pad.t - pad.b);
  const d = points.map((p, i) => `${i ? 'L' : 'M'} ${x(i)} ${y(p.value)}`).join(' ');
  const area = `${d} L ${x(points.length - 1)} ${H - pad.b} L ${x(0)} ${H - pad.b} Z`;
  return <svg className="trend" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={L('Biểu đồ tiến bộ', 'Progress chart')}>
    <defs><linearGradient id={gid} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="var(--wine)" stopOpacity=".22" /><stop offset="100%" stopColor="var(--wine)" stopOpacity="0" /></linearGradient></defs>
    {[0, 25, 50, 75, 100].map((v) => <g key={v}><line x1={pad.l} x2={W - pad.r} y1={y(v)} y2={y(v)} className="trend-grid" /><text x={pad.l - 8} y={y(v)} textAnchor="end" dominantBaseline="middle" className="trend-axis">{v}</text></g>)}
    <line x1={pad.l} x2={W - pad.r} y1={y(target)} y2={y(target)} className="trend-target" />
    <motion.path d={area} fill={`url(#${gid})`} initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }} />
    <motion.path d={d} className="trend-line" initial={reduce ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1, ease: EASE }} />
    {points.map((p, i) => <g key={i}>
      <circle cx={x(i)} cy={y(p.value)} r={p.live ? 5.5 : 4} className={p.live ? 'trend-dot live' : 'trend-dot'} />
      <text x={x(i)} y={y(p.value) - 11} textAnchor="middle" className="trend-val">{p.value}</text>
      <text x={x(i)} y={H - 8} textAnchor="middle" className="trend-axis">{p.live ? L('Hiện tại', 'Now') : formatDate(p.at, lang)}</text>
    </g>)}
  </svg>;
}

/** Small circular score used on soft-skill and KPI cards. */
export function ScoreRing({ value, size = 56, stroke = 6 }) {
  const reduce = useReducedMotion();
  const r = (size - stroke) / 2; const len = 2 * Math.PI * r;
  const safe = value === null || value === undefined ? 0 : Math.max(0, Math.min(100, value));
  return <div className="ring" style={{ width: size, height: size }}>
    <svg viewBox={`0 0 ${size} ${size}`}>
      <circle cx={size / 2} cy={size / 2} r={r} stroke="var(--line)" strokeWidth={stroke} fill="none" />
      <motion.circle cx={size / 2} cy={size / 2} r={r} stroke={levelColor(value)} strokeWidth={stroke} fill="none" strokeLinecap="round" strokeDasharray={len} transform={`rotate(-90 ${size / 2} ${size / 2})`}
        initial={reduce ? false : { strokeDashoffset: len }} animate={{ strokeDashoffset: len * (1 - safe / 100) }} transition={{ duration: 0.9, ease: EASE }} />
    </svg>
    <b className="num">{value === null || value === undefined ? '—' : Math.round(value)}</b>
  </div>;
}

// Smooth path through points (Catmull–Rom converted to cubic Béziers).
function smooth(pts) {
  if (pts.length < 3) return pts.map(([x, y], i) => `${i ? 'L' : 'M'} ${x} ${y}`).join(' ');
  let d = `M ${pts[0][0]} ${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i += 1) {
    const p0 = pts[i - 1] || pts[i]; const p1 = pts[i]; const p2 = pts[i + 1]; const p3 = pts[i + 2] || p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C ${c1[0]} ${c1[1]}, ${c2[0]} ${c2[1]}, ${p2[0]} ${p2[1]}`;
  }
  return d;
}

/** Large progress chart: average skill level across assessments, with the change since the first one. */
export function ProgressChart({ history = [], current = 0, target = 80, height = 280 }) {
  const { L, lang } = useLanguage();
  const reduce = useReducedMotion();
  const gid = `pg-${useId().replace(/:/g, '')}`;
  const [hover, setHover] = useState(null);
  const past = history.slice(-10).map((h) => ({ value: h.average, at: h.at, label: h.label }));
  // Right after a test the last snapshot already is "now": do not draw the same point twice.
  const points = past.length && past.at(-1).value === current ? [...past.slice(0, -1), { ...past.at(-1), live: true }] : [...past.slice(-9), { value: current, live: true }];
  const first = history[0]?.average;
  const diff = first === undefined ? null : current - first;
  const best = Math.max(...points.map((p) => p.value));
  const W = 760; const H = height; const pad = { l: 40, r: 28, t: 28, b: 38 };
  const x = (i) => (points.length === 1 ? W / 2 : pad.l + (i * (W - pad.l - pad.r)) / (points.length - 1));
  const y = (v) => pad.t + (1 - Math.max(0, Math.min(100, v)) / 100) * (H - pad.t - pad.b);
  const pts = points.map((p, i) => [x(i), y(p.value)]);
  const line = smooth(pts);
  const area = `${line} L ${pts.at(-1)[0]} ${H - pad.b} L ${pts[0][0]} ${H - pad.b} Z`;
  const kind = (p) => (p.live ? L('Hiện tại', 'Now') : p.label === 'baseline' ? L('Mốc đầu', 'Baseline') : p.label === 'test' ? L('Bài test', 'Test') : L('Đánh giá lại', 'Re-assessed'));
  return <div className="progress-chart">
    <div className="progress-stats">
      <div><small>{L('Lần đầu', 'First')}</small><b className="num">{first ?? '—'}</b></div>
      <div><small>{L('Hiện tại', 'Now')}</small><b className="num">{current}</b></div>
      <div className={`delta ${diff > 0 ? 'up' : diff < 0 ? 'down' : ''}`}><small>{L('Thay đổi', 'Change')}</small><b className="num">{diff === null ? '—' : `${diff > 0 ? '+' : ''}${diff}`}</b></div>
      <div><small>{L('Cao nhất', 'Best')}</small><b className="num">{best}</b></div>
      <div><small>{L('Còn tới mục tiêu', 'To target')}</small><b className="num">{Math.max(0, target - current)}</b></div>
    </div>
    <svg className="progress-svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={L('Biểu đồ tiến bộ', 'Progress chart')} onMouseLeave={() => setHover(null)}>
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="var(--wine)" stopOpacity=".28" /><stop offset="100%" stopColor="var(--wine)" stopOpacity="0" /></linearGradient>
        <linearGradient id={`${gid}-l`} x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stopColor="var(--navy-2)" /><stop offset="100%" stopColor="var(--wine)" /></linearGradient>
      </defs>
      <rect x={pad.l} y={y(100)} width={W - pad.l - pad.r} height={y(target) - y(100)} className="progress-zone" />
      {[0, 20, 40, 60, 80, 100].map((v) => <g key={v}><line x1={pad.l} x2={W - pad.r} y1={y(v)} y2={y(v)} className="trend-grid" /><text x={pad.l - 10} y={y(v)} textAnchor="end" dominantBaseline="middle" className="trend-axis">{v}</text></g>)}
      <line x1={pad.l} x2={W - pad.r} y1={y(target)} y2={y(target)} className="trend-target" />
      <text x={W - pad.r} y={y(target) - 7} textAnchor="end" className="progress-target-label">{L(`Mục tiêu ${target}`, `Target ${target}`)}</text>
      {points.length > 1 && <motion.path d={area} fill={`url(#${gid})`} initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5, duration: 0.6 }} />}
      {points.length > 1 && <motion.path d={line} className="progress-line" stroke={`url(#${gid}-l)`} initial={reduce ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.1, ease: EASE }} />}
      {points.map((p, i) => <g key={i} onMouseEnter={() => setHover(i)} onFocus={() => setHover(i)} tabIndex={0}>
        <rect x={pts[i][0] - 24} y={pad.t} width={48} height={H - pad.t - pad.b} fill="transparent" />
        {hover === i && <line x1={pts[i][0]} x2={pts[i][0]} y1={pad.t} y2={H - pad.b} className="progress-cursor" />}
        <motion.circle cx={pts[i][0]} cy={pts[i][1]} r={p.live ? 7 : 5} className={p.live ? 'trend-dot live' : 'trend-dot'} initial={reduce ? false : { scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.3 + i * 0.06 }} />
        <text x={pts[i][0]} y={pts[i][1] - 14} textAnchor="middle" className="progress-val">{p.value}</text>
        <text x={pts[i][0]} y={H - 14} textAnchor="middle" className="trend-axis">{p.live ? L('Hiện tại', 'Now') : formatDate(p.at, lang)}</text>
      </g>)}
      {hover !== null && (() => { const p = points[hover]; const tx = Math.min(W - 90, Math.max(90, pts[hover][0])); return <g className="radar-tip" transform={`translate(${tx} ${Math.max(18, pts[hover][1] - 40)})`}>
        <rect x={-62} y={-15} width={124} height={24} rx={8} /><text textAnchor="middle" y={1}>{kind(p)} · {p.value}/100</text></g>; })()}
    </svg>
    {points.length < 2 && <p className="small muted center">{L('Làm lại bài test hoặc hoàn thành nhiệm vụ để thấy đường tiến bộ.', 'Retake the test or complete tasks to see your progress line.')}</p>}
  </div>;
}
