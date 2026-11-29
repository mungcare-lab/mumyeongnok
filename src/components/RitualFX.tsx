// 연출용 SVG 마법진 + Canvas 파티클 (외부 이미지 0, CSS/SVG/Canvas만 사용)
import { useEffect, useRef } from 'react';

export type FXQuality = 'high' | 'normal' | 'low';

export function MagicCircle({
  grade = 'SR',
  state = 'charging',
  guaranteed = false,
  size = 260,
}: {
  grade?: string;
  state?: 'charging' | 'burst' | 'cracked' | 'closed';
  guaranteed?: boolean;
  size?: number;
}) {
  const color = grade === 'UR' ? '#e08573' : grade === 'LR' ? '#d8cfe6' : grade === 'SSR' ? '#f0cf7d' : grade === 'SR' ? '#b58fe8' : grade === 'R' ? '#7fb6e8' : '#c9c9c4';
  const ticks = Array.from({ length: 24 }, (_, i) => i);
  return (
    <svg
      viewBox="0 0 300 300"
      width={size}
      height={size}
      className={`magic-circle mc-${state} ${guaranteed ? 'mc-guaranteed' : ''}`}
      style={{ ['--mc' as string]: color }}
      aria-hidden
    >
      <defs>
        <radialGradient id="mcGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={color} stopOpacity="0.42" />
          <stop offset="60%" stopColor={color} stopOpacity="0.08" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </radialGradient>
        <filter id="mcBlur"><feGaussianBlur stdDeviation="2.2" /></filter>
      </defs>
      <circle cx="150" cy="150" r="142" fill="url(#mcGlow)" />
      <g className="mc-rotate" stroke={color} fill="none">
        <circle cx="150" cy="150" r="120" strokeWidth="1.1" strokeDasharray="5 9" opacity="0.75" />
        <circle cx="150" cy="150" r="98" strokeWidth="0.8" opacity="0.55" />
        {ticks.map((i) => {
          const a = (i / ticks.length) * Math.PI * 2;
          const r1 = i % 3 === 0 ? 86 : 92;
          const r2 = 100;
          return (
            <line
              key={i}
              x1={150 + Math.cos(a) * r1}
              y1={150 + Math.sin(a) * r1}
              x2={150 + Math.cos(a) * r2}
              y2={150 + Math.sin(a) * r2}
              strokeWidth={i % 3 === 0 ? 1.4 : 0.7}
              opacity={0.75}
            />
          );
        })}
      </g>
      <g className="mc-rotate-rev" stroke={color} fill="none" opacity="0.8">
        <circle cx="150" cy="150" r="70" strokeWidth="0.9" strokeDasharray="2 6" />
        <polygon points="150,84 208,188 92,188" strokeWidth="0.9" />
        <polygon points="150,216 92,112 208,112" strokeWidth="0.9" />
      </g>
      <g stroke={color} fill="none" filter="url(#mcBlur)" opacity="0.55">
        <circle cx="150" cy="150" r="120" strokeWidth="2.4" />
      </g>
      {state === 'cracked' && (
        <g stroke={color} strokeWidth="1.6" fill="none" opacity="0.9" className="mc-cracks">
          <path d="M150 32 l-14 52 l26 30 l-18 36 l22 28 l-10 40" />
          <path d="M62 150 l38 -10 l22 24 l-14 30 l30 16" />
          <path d="M232 150 l-34 8 l-16 -26 l18 -24 l-26 -18" />
        </g>
      )}
      {state === 'burst' && <circle cx="150" cy="150" r="118" stroke={color} strokeWidth="2" fill="none" className="mc-burst" />}
      <circle cx="150" cy="150" r="8" fill={color} opacity="0.85" />
    </svg>
  );
}

export function ParticleField({
  color = '#f0cf7d',
  quality = 'high',
  active = true,
  seed = 1,
}: {
  color?: string;
  quality?: FXQuality;
  active?: boolean;
  seed?: number;
}) {
  const ref = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    if (!active || quality === 'low') return;
    const canvas = ref.current;
    if (!canvas) return;
    const parent = canvas.parentElement;
    if (!parent) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const resize = () => {
      canvas.width = Math.max(1, parent.clientWidth * dpr);
      canvas.height = Math.max(1, parent.clientHeight * dpr);
    };
    resize();
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const count = quality === 'high' ? 90 : 44;
    const cx = canvas.width / 2;
    const cy = canvas.height * 0.52;
    let s = seed >>> 0 || 1;
    const rnd = () => {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
    const parts = Array.from({ length: count }, () => {
      const a = rnd() * Math.PI * 2;
      const speed = (0.7 + rnd() * 2.2) * (quality === 'high' ? 1 : 0.8);
      return { a, speed, r: 1 + rnd() * 2.4, life: 0.4 + rnd() * 0.9, dist: 8 + rnd() * 30 };
    });
    const start = performance.now();
    let raf = 0;
    const draw = (now: number) => {
      const t = (now - start) / 1000;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const fade = Math.max(0, 1 - t / 2.1);
      for (const p of parts) {
        const d = (p.dist + t * 120 * p.speed) * dpr;
        const x = cx + Math.cos(p.a) * d;
        const y = cy + Math.sin(p.a) * d + t * t * 26 * dpr;
        const alpha = Math.max(0, Math.min(1, p.life * fade));
        ctx.beginPath();
        ctx.fillStyle = color;
        ctx.globalAlpha = alpha * 0.85;
        ctx.arc(x, y, p.r * dpr, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = alpha * 0.18;
        ctx.beginPath();
        ctx.arc(x, y, p.r * 3.4 * dpr, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      if (t < 2.2) raf = requestAnimationFrame(draw);
      else ctx.clearRect(0, 0, canvas.width, canvas.height);
    };
    raf = requestAnimationFrame(draw);
    window.addEventListener('resize', resize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, [active, color, quality, seed]);
  if (!active || quality === 'low') return null;
  return <canvas ref={ref} className="particle-canvas" aria-hidden />;
}

export function RiftFX({ color = '#d8cfe6', open = true }: { color?: string; open?: boolean }) {
  return (
    <svg viewBox="0 0 600 300" className={`rift-fx ${open ? 'open' : 'closed'}`} aria-hidden preserveAspectRatio="none">
      <defs>
        <linearGradient id="riftGrad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={color} stopOpacity="0" />
          <stop offset="45%" stopColor={color} stopOpacity="0.9" />
          <stop offset="55%" stopColor="#fff6df" stopOpacity="0.95" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d="M300 6 L286 64 L312 96 L278 138 L318 176 L288 224 L306 294" stroke="url(#riftGrad)" strokeWidth="4" fill="none" className="rift-line" />
      <path d="M300 6 L286 64 L312 96 L278 138 L318 176 L288 224 L306 294" stroke={color} strokeWidth="18" opacity="0.16" fill="none" />
    </svg>
  );
}

export function StarPips({ stars, max = 5 }: { stars: number; max?: number }) {
  return (
    <div className="star-pips" aria-label={`각성 ${stars}성`}>
      {Array.from({ length: max }, (_, i) => (
        <span key={i} className={`star ${i < stars ? 'on' : ''}`} style={{ animationDelay: `${i * 0.12}s` }}>★</span>
      ))}
    </div>
  );
}
