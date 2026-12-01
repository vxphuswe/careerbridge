import { useEffect, useRef } from 'react';

// Realistic snowfall on a canvas: six-armed crystals with side branches in front, soft out-of-focus
// flakes behind, three depths with parallax, swaying, slowly changing wind and gentle spin.
// While `active` it keeps snowing; when it turns false no new flakes start and the rest fall away,
// so the snow never just vanishes. Purely decorative and never catches clicks.

const rand = (a, b) => a + Math.random() * (b - a);

const TONES = {
  dark: { line: 'rgba(255,255,255,0.95)', glow: 'rgba(170,205,255,0.9)', core: 'rgba(255,255,255,0.95)', soft: ['rgba(255,255,255,1)', 'rgba(255,255,255,0.75)', 'rgba(225,238,255,0)'] },
  // on a light page pure white disappears, so flakes get an icy blue body and a faint shadow
  light: { line: 'rgba(150,188,236,0.95)', glow: 'rgba(60,100,170,0.35)', core: 'rgba(190,215,245,1)', soft: ['rgba(176,204,240,0.95)', 'rgba(196,220,246,0.6)', 'rgba(220,234,250,0)'] }
};

function crystalSprite(size, seed, tone) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d');
  const R = size / 2 - 3;
  g.translate(size / 2, size / 2);
  g.strokeStyle = tone.line;
  g.lineCap = 'round';
  g.shadowColor = tone.glow;
  g.shadowBlur = size / 10;
  const branches = 2 + (seed % 3);
  const tipStyle = seed % 2;
  for (let arm = 0; arm < 6; arm++) {
    g.save();
    g.rotate((arm * Math.PI) / 3);
    g.lineWidth = Math.max(1, size / 26);
    g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -R); g.stroke();
    g.lineWidth = Math.max(0.8, size / 36);
    for (let b = 1; b <= branches; b++) {
      const y = -R * (0.25 + (b / (branches + 1)) * 0.7);
      const len = R * (0.42 - b * 0.08) * (0.8 + ((seed * 7 + b) % 5) / 10);
      g.beginPath(); g.moveTo(0, y); g.lineTo(-len * 0.75, y - len * 0.75); g.moveTo(0, y); g.lineTo(len * 0.75, y - len * 0.75); g.stroke();
    }
    if (tipStyle) { g.beginPath(); g.arc(0, -R * 0.92, size / 30, 0, Math.PI * 2); g.fillStyle = tone.core; g.fill(); }
    g.restore();
  }
  g.beginPath(); g.arc(0, 0, size / 14, 0, Math.PI * 2); g.fillStyle = tone.core; g.fill();
  return c;
}

function softSprite(size, tone) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, tone.soft[0]);
  grad.addColorStop(0.45, tone.soft[1]);
  grad.addColorStop(1, tone.soft[2]);
  g.fillStyle = grad; g.fillRect(0, 0, size, size);
  return c;
}

export default function SnowCanvas({ active = true, density = 1, tone = 'dark', className = '', onIdle }) {
  const ref = useRef(null);
  const idleRef = useRef(onIdle);
  idleRef.current = onIdle;
  const activeRef = useRef(active);
  activeRef.current = active;
  const kick = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    const colors = TONES[tone] || TONES.dark;
    const crystals = Array.from({ length: 6 }, (_, i) => crystalSprite(96, i + 1, colors));
    const soft = softSprite(48, colors);
    let w = 0; let h = 0; let dpr = 1;
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const target = () => Math.round(Math.min(160, (w * h) / 9000) * density);
    const make = (fromTop) => {
      const z = Math.pow(Math.random(), 0.8); // 0 far … 1 near
      const crystal = z > 0.55;
      const size = crystal ? rand(12, 26) * (0.6 + z * 0.6) : rand(3, 8) * (0.5 + z);
      return {
        x: rand(-40, w + 40), y: fromTop ? rand(-60, -10) : rand(-h, h),
        z, size, crystal, sprite: crystals[Math.floor(Math.random() * crystals.length)],
        vy: 18 + z * 55 + rand(-6, 6), phase: rand(0, Math.PI * 2), freq: rand(0.5, 1.3), amp: rand(10, 32) * (0.4 + z),
        rot: rand(0, Math.PI * 2), vr: rand(-0.8, 0.8), alpha: crystal ? 0.75 + z * 0.25 : 0.35 + z * 0.5
      };
    };
    let flakes = [];
    let raf = 0; let last = 0; let t = 0;
    const frame = (now) => {
      const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016);
      last = now; t += dt;
      const wind = Math.sin(t * 0.13) * 18 + Math.sin(t * 0.37 + 1.3) * 10 + Math.sin(t * 0.9) * 4;
      if (activeRef.current) {
        const want = target();
        let spawn = Math.min(4, want - flakes.length);
        while (spawn-- > 0) flakes.push(make(flakes.length > want * 0.3));
      }
      ctx.clearRect(0, 0, w, h);
      flakes = flakes.filter((f) => f.y < h + 40 && f.x > -80 && f.x < w + 80);
      flakes.sort((a, b) => a.z - b.z);
      for (const f of flakes) {
        f.y += f.vy * dt;
        f.x += (wind * (0.3 + f.z) + Math.cos(t * f.freq + f.phase) * f.amp * 0.6) * dt;
        f.rot += f.vr * dt;
        const sx = f.x + Math.sin(t * f.freq + f.phase) * f.amp * 0.25;
        ctx.globalAlpha = f.alpha;
        if (f.crystal) {
          ctx.save(); ctx.translate(sx, f.y); ctx.rotate(f.rot);
          // a slight tumble: the flake tilts so it looks three-dimensional
          ctx.scale(1, 0.75 + 0.25 * Math.cos(t * f.freq * 1.6 + f.phase));
          ctx.drawImage(f.sprite, -f.size / 2, -f.size / 2, f.size, f.size);
          ctx.restore();
        } else {
          ctx.drawImage(soft, sx - f.size / 2, f.y - f.size / 2, f.size, f.size);
        }
      }
      ctx.globalAlpha = 1;
      if (!activeRef.current && flakes.length === 0) { raf = 0; last = 0; idleRef.current?.(); return; }
      raf = requestAnimationFrame(frame);
    };
    kick.current = () => { if (!raf) raf = requestAnimationFrame(frame); };
    kick.current();
    const vis = () => { if (document.hidden) { cancelAnimationFrame(raf); raf = 0; last = 0; } else kick.current(); };
    document.addEventListener('visibilitychange', vis);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize); document.removeEventListener('visibilitychange', vis); kick.current = null; };
  }, [density, tone]);

  useEffect(() => { if (active) kick.current?.(); }, [active]);

  return <canvas ref={ref} className={`snow-canvas ${className}`} aria-hidden="true" />;
}
