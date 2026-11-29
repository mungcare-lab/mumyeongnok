// 몬스터 아트 — 외부 이미지 0원, 데이터 기반 결정적 SVG (종족·속성·등급별 형태)
import type { MonsterDef } from '../data/monsters';

const ATTR: Record<string, { body: string; glow: string; rim: string }> = {
  불: { body: '#5a2a20', glow: '#ff9b63', rim: '#e08573' },
  물: { body: '#1b3e4c', glow: '#8fe0f0', rim: '#7fc4e0' },
  자연: { body: '#25452b', glow: '#b9e88e', rim: '#8fce8a' },
  번개: { body: '#2c2c52', glow: '#cfcbff', rim: '#b7b3ff' },
  빛: { body: '#4a4228', glow: '#fff0c2', rim: '#f0cf7d' },
  어둠: { body: '#241d33', glow: '#b9a6d9', rim: '#a58fc9' },
  대지: { body: '#3d3120', glow: '#e6c48a', rim: '#c9a46b' },
  바람: { body: '#22443d', glow: '#cdf3e6', rim: '#b5e3d4' },
  공허: { body: '#2a2035', glow: '#e0c2ff', rim: '#c9a8e8' },
};

function hash(id: string): number {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  return h;
}

export function MonsterArt({ mon, className }: { mon: MonsterDef; className?: string }) {
  const p = ATTR[mon.attribute] ?? ATTR['자연'];
  const h = hash(mon.id);
  const variant = h % 5;
  const isBoss = mon.tier === 'boss';
  const isElite = mon.tier === 'elite';
  const size = 100;
  const eyeCount = variant === 3 ? 3 : 2;
  return (
    <svg viewBox="0 0 100 100" className={className} style={{ width: '100%', height: '100%', display: 'block' }} aria-label={`${mon.name} 실루엣`}>
      <defs>
        <radialGradient id={`mg-${mon.id}`} cx="50%" cy="58%" r="55%">
          <stop offset="0%" stopColor={p.glow} stopOpacity="0.35" />
          <stop offset="65%" stopColor={p.glow} stopOpacity="0.06" />
          <stop offset="100%" stopColor={p.glow} stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="100" height="100" fill="#0a1713" />
      <rect width="100" height="100" fill={`url(#mg-${mon.id})`} />
      {/* 지면 */}
      <ellipse cx="50" cy="88" rx={isBoss ? 40 : 28} ry="5" fill={p.body} opacity="0.55" />
      {/* 몸통 */}
      {variant === 0 && <path d="M28 84 q0 -30 22 -40 q22 10 22 40 z" fill={p.body} stroke={p.rim} strokeOpacity="0.55" strokeWidth="1" />}
      {variant === 1 && <path d="M22 84 q4 -28 28 -38 q24 10 28 38 z" fill={p.body} stroke={p.rim} strokeOpacity="0.55" strokeWidth="1" />}
      {variant === 2 && <path d="M50 30 q26 6 24 34 q-2 20 -24 20 q-22 0 -24 -20 q-2 -28 24 -34 z" fill={p.body} stroke={p.rim} strokeOpacity="0.55" strokeWidth="1" />}
      {variant === 3 && <path d="M34 86 q-8 -22 4 -40 q12 -18 24 0 q12 18 4 40 z" fill={p.body} stroke={p.rim} strokeOpacity="0.55" strokeWidth="1" />}
      {variant === 4 && <path d="M20 86 q10 -34 30 -42 q20 8 30 42 z" fill={p.body} stroke={p.rim} strokeOpacity="0.55" strokeWidth="1" />}
      {/* 머리 */}
      <circle cx="50" cy={isBoss ? 26 : 32} r={isBoss ? 17 : 13} fill={p.body} stroke={p.rim} strokeOpacity="0.6" strokeWidth="1" />
      {/* 뿔/귀 */}
      {isBoss ? (
        <g stroke={p.rim} strokeWidth="1.6" fill="none" opacity="0.9">
          <path d="M34 18 q-12 -12 -2 -16 q8 8 12 14" />
          <path d="M66 18 q12 -12 2 -16 q-8 8 -12 14" />
          <path d="M50 8 q-4 -8 0 -8 q4 0 0 8" />
        </g>
      ) : (
        <g stroke={p.rim} strokeWidth="1.3" fill="none" opacity="0.75">
          {variant % 2 === 0 ? (
            <>
              <path d={`M40 ${isElite ? 18 : 22} l-7 -8`} />
              <path d={`M60 ${isElite ? 18 : 22} l7 -8`} />
            </>
          ) : (
            <>
              <path d={`M37 ${isElite ? 20 : 24} q-8 -6 -10 3`} />
              <path d={`M63 ${isElite ? 20 : 24} q8 -6 10 3`} />
            </>
          )}
          {isElite && <path d="M50 15 q-3 -8 0 -9 q3 1 0 9" />}
        </g>
      )}
      {/* 눈 */}
      <g fill={p.glow}>
        {eyeCount === 2 ? (
          <>
            <circle cx="45" cy={isBoss ? 25 : 31} r="2.2" />
            <circle cx="55" cy={isBoss ? 25 : 31} r="2.2" />
          </>
        ) : (
          <>
            <circle cx="43" cy={isBoss ? 26 : 32} r="1.8" />
            <circle cx="50" cy={isBoss ? 23 : 29} r="1.8" />
            <circle cx="57" cy={isBoss ? 26 : 32} r="1.8" />
          </>
        )}
      </g>
      {/* 팔/다리 */}
      <g stroke={p.body} strokeWidth="4" strokeLinecap="round" opacity="0.9">
        <path d={variant === 2 ? 'M68 58 q12 6 10 18' : 'M72 60 q12 8 8 22'} />
        <path d={variant === 2 ? 'M32 58 q-12 6 -10 18' : 'M28 60 q-12 8 -8 22'} />
      </g>
      {/* 보스 뿌리 */}
      {isBoss && (
        <g stroke={p.rim} strokeWidth="2" fill="none" opacity="0.7">
          <path d="M24 82 q-14 2 -18 12" />
          <path d="M76 82 q14 2 18 12" />
          <path d="M38 86 q-6 8 -2 12" />
          <path d="M62 86 q6 8 2 12" />
        </g>
      )}
      {/* 등급 표식 */}
      {isElite && <circle cx="50" cy="54" r="3" fill={p.rim} opacity="0.75" />}
      {isBoss && <circle cx="50" cy="50" r="5" fill="none" stroke={p.rim} strokeWidth="1.4" opacity="0.85" />}
    </svg>
  );
}
