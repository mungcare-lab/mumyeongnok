// 무명록 V6.0 — 카드 아트
// 기존 원화 7종(몰리·몽글·루루·포포·키리온·솔라디스·아르케온)은 실제 일러스트를 쓰고,
// 나머지 43종은 제3장 '0원' 원칙에 따라 속성·종족·역할 데이터로 결정적으로 그린
// 페이퍼컷 실루엣 아트로 처리한다(유료 생성·외주 0회).
import { useEffect, useState } from 'react';
import type { Character } from '../data/characters';
import { ART_IDS } from '../data/artManifest';

type Family = 'humanoid' | 'beast' | 'dragon' | 'spirit' | 'construct';

const FAMILY = (race: string): Family => {
  if (['야수', '수인'].includes(race)) return 'beast';
  if (['용족', '괴수'].includes(race)) return 'dragon';
  if (['정령', '신수'].includes(race)) return 'spirit';
  if (['골렘', '고대 병기'].includes(race)) return 'construct';
  return 'humanoid';
};

interface Palette {
  sky: [string, string];
  far: string;
  near: string;
  figure: string;
  rim: string;
  glow: string;
  cloth: string;
}

const PALETTE: Record<string, Palette> = {
  불: { sky: ['#2a1410', '#7d3a24'], far: '#5c2c1f', near: '#331a14', figure: '#1a0d0a', rim: '#f0a35e', glow: '#ffb968', cloth: '#a8532f' },
  물: { sky: ['#0c2029', '#1f5a6b'], far: '#1a4a5a', near: '#0d2530', figure: '#07161c', rim: '#7fd0e0', glow: '#9fe6f5', cloth: '#3f8fa3' },
  자연: { sky: ['#122417', '#3f6a34'], far: '#2f5230', near: '#17281a', figure: '#0b170e', rim: '#a9d47c', glow: '#c8ee9a', cloth: '#6d9a4a' },
  번개: { sky: ['#171732', '#3f3f78'], far: '#2c2c58', near: '#15152c', figure: '#0b0b1a', rim: '#b7b3ff', glow: '#d9d6ff', cloth: '#5b5fa8' },
  빛: { sky: ['#262417', '#7c6a35'], far: '#5c4f28', near: '#2a2415', figure: '#171208', rim: '#f5e2a8', glow: '#fff2c4', cloth: '#c9b073' },
  어둠: { sky: ['#100f1a', '#312a44'], far: '#282136', near: '#14111d', figure: '#08070d', rim: '#8d7fb0', glow: '#b3a4d6', cloth: '#514a72' },
  대지: { sky: ['#221c14', '#5d4a2c'], far: '#48381f', near: '#241d12', figure: '#130f08', rim: '#c9a46b', glow: '#e6c48a', cloth: '#8a6a3f' },
  바람: { sky: ['#102622', '#356a60'], far: '#265049', near: '#10231f', figure: '#081714', rim: '#b5e3d4', glow: '#d4f6ea', cloth: '#7fb6a6' },
  공허: { sky: ['#110e16', '#3b2b45'], far: '#2c2136', near: '#150f1b', figure: '#08060b', rim: '#b090c9', glow: '#d8b8f0', cloth: '#6f5a83' },
};

function prng(seed: number) {
  let s = (seed * 2654435761) >>> 0;
  return () => {
    s ^= s << 13; s >>>= 0;
    s ^= s >> 17;
    s ^= s << 5; s >>>= 0;
    return s / 4294967296;
  };
}

const RIM = (p: Palette) => ({ stroke: p.rim, strokeOpacity: 0.45, strokeWidth: 1.4, fill: 'none' });

export function CardArtSVG({ ch, className }: { ch: Character; className?: string }) {
  const p = PALETTE[ch.attribute] ?? PALETTE['빛'];
  const fam = FAMILY(ch.race);
  const rnd = prng(ch.id * 977 + 13);
  const variant = ch.id % 3;
  const gid = `c${ch.id}`;

  const trees = Array.from({ length: 9 }, (_, i) => ({
    x: -6 + i * 38 + Math.floor(rnd() * 18),
    h: 120 + Math.floor(rnd() * 210),
    w: 22 + Math.floor(rnd() * 14),
  }));
  const lanterns = Array.from({ length: 7 }, () => ({
    x: 18 + Math.floor(rnd() * 264),
    y: 34 + Math.floor(rnd() * 210),
    r: 1.4 + rnd() * 1.8,
  }));

  return (
    <svg className={className} viewBox="0 0 300 400" preserveAspectRatio="xMidYMid slice" role="img" aria-label={`${ch.name} 카드 아트`}>
      <defs>
        <linearGradient id={`${gid}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={p.sky[1]} />
          <stop offset="100%" stopColor={p.sky[0]} />
        </linearGradient>
        <radialGradient id={`${gid}-halo`} cx="50%" cy="56%" r="52%">
          <stop offset="0%" stopColor={p.glow} stopOpacity="0.5" />
          <stop offset="62%" stopColor={p.glow} stopOpacity="0.12" />
          <stop offset="100%" stopColor={p.glow} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${gid}-fade`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#040a08" stopOpacity="0.55" />
          <stop offset="55%" stopColor="#040a08" stopOpacity="0" />
          <stop offset="100%" stopColor="#040a08" stopOpacity="0.72" />
        </linearGradient>
        <filter id={`${gid}-grain`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={ch.id} result="n" />
          <feColorMatrix in="n" type="saturate" values="0" result="m" />
          <feComponentTransfer in="m"><feFuncA type="linear" slope="0.07" /></feComponentTransfer>
        </filter>
        <clipPath id={`${gid}-clip`}>
          <path d="M30 400 L30 152 Q30 44 150 44 Q270 44 270 152 L270 400 Z" />
        </clipPath>
      </defs>

      <g clipPath={`url(#${gid}-clip)`}>
        <rect width="300" height="400" fill={`url(#${gid}-sky)`} />
        {/* 먼 안개 */}
        <ellipse cx="150" cy="330" rx="170" ry="90" fill={p.glow} opacity="0.09" />
        {/* 종이컷 숲 3겹 */}
        {trees.map((t, i) => (
          <path
            key={`t1${i}`}
            d={`M${t.x} 400 L${t.x} ${400 - t.h} q${t.w / 2} ${-t.h * 0.42} ${t.w} 0 L${t.x + t.w} 400 Z`}
            fill={p.far}
            opacity={0.5 + (i % 3) * 0.12}
          />
        ))}
        {trees.slice(0, 6).map((t, i) => (
          <path
            key={`t2${i}`}
            d={`M${t.x + 12} 400 L${t.x + 12} ${400 - t.h * 0.72} q${t.w / 2} ${-t.h * 0.34} ${t.w} 0 L${t.x + 12 + t.w} 400 Z`}
            fill={p.near}
            opacity="0.85"
          />
        ))}
        <rect width="300" height="400" fill={`url(#${gid}-halo)`} />
        {lanterns.map((l, i) => (
          <g key={`l${i}`}>
            <circle cx={l.x} cy={l.y} r={l.r * 3.4} fill={p.glow} opacity="0.1" />
            <circle cx={l.x} cy={l.y} r={l.r} fill={p.glow} opacity="0.85" />
          </g>
        ))}

        {/* 등급 장식: 신격·태초는 머리 뒤 후광, 영웅·전설은 종이 별가루 */}
        {(ch.grade === 'UR' || ch.grade === 'LR') && (
          <g>
            <circle cx="150" cy="118" r="54" fill="none" stroke={p.rim} strokeOpacity="0.22" />
            <circle cx="150" cy="118" r="66" fill="none" stroke={p.rim} strokeOpacity="0.1" />
          </g>
        )}
        {['SR', 'SSR'].includes(ch.grade) &&
          Array.from({ length: 5 }, (_, i) => (
            <circle key={i} cx={68 + ((i * 47 + ch.id * 13) % 160)} cy={110 + ((i * 63 + ch.id * 7) % 190)} r={1.1} fill={p.glow} opacity="0.65" />
          ))}

        {/* 속성 문양 — 카드의 주인공이 되는 큰 페이퍼컷 문장 */}
        <circle cx="150" cy="152" r="104" fill={p.glow} opacity="0.07" />
        <circle cx="150" cy="152" r="88" fill="none" stroke={p.rim} strokeOpacity="0.18" strokeDasharray="3 7" />
        <g opacity="0.62" transform="translate(150 150) scale(1.85)">
          <Sigil attr={ch.attribute} color={p.glow} />
        </g>

        {/* 인물 실루엣 — 문장 아래 작은 여행자 (원경 장면) */}
        <g transform="translate(150 404) scale(0.54) translate(-150 -404)">
          {fam === 'humanoid' && <Humanoid p={p} variant={variant} roleKey={ch.roleKey} job={ch.job} trait={traitOf(ch.race)} />}
          {fam === 'beast' && <Beast p={p} variant={variant} role={ch.roleKey} job={ch.job} />}
          {fam === 'dragon' && <Dragon p={p} variant={variant} role={ch.roleKey} job={ch.job} />}
          {fam === 'spirit' && <Spirit p={p} variant={variant} role={ch.roleKey} job={ch.job} />}
          {fam === 'construct' && <Construct p={p} variant={variant} role={ch.roleKey} job={ch.job} />}
        </g>

        {(ch.grade === 'UR' || ch.grade === 'LR') && (
          <g>
            <path d="M150 232 l9 12 l-9 12 l-9 -12 Z" fill={p.glow} opacity="0.5" />
            <circle cx="150" cy="244" r="16" fill="none" stroke={p.rim} strokeOpacity="0.25" />
          </g>
        )}
        {/* 지면 능선 */}
        <path d="M0 360 q46 -12 92 -2 q34 8 58 8 q30 0 62 -8 q44 -10 88 2 L300 400 L0 400 Z" fill="#040b09" opacity="0.9" />
        <path d="M0 360 q46 -12 92 -2 q34 8 58 8" stroke={p.rim} strokeOpacity="0.16" fill="none" />
        <rect width="300" height="400" fill={`url(#${gid}-fade)`} />
        <rect width="300" height="400" filter={`url(#${gid}-grain)`} opacity="0.55" />
      </g>

      {/* 아치 프레임 */}
      <path d="M30 400 L30 152 Q30 44 150 44 Q270 44 270 152 L270 400" fill="none" stroke={p.rim} strokeOpacity="0.38" strokeWidth="1.2" />
      <path d="M38 400 L38 154 Q38 52 150 52 Q262 52 262 154 L262 400" fill="none" stroke="#f1e7d4" strokeOpacity="0.08" strokeWidth="1" />
      {/* 속성 문양 */}
      <g opacity="0.5">
        <circle cx="150" cy="30" r="9" fill="none" stroke={p.rim} strokeWidth="0.9" />
        <circle cx="150" cy="30" r="3" fill={p.glow} />
      </g>
    </svg>
  );
}

/* ── 실루엣 도형 ─────────────────────────────────────────────── */

type Fig = { p: Palette; variant: number; role: string };

type Trait = 'horns' | 'ears' | 'wings' | 'halo' | 'none';

function traitOf(race: string): Trait {
  if (['용족', '마족', '괴수', '초월체'].includes(race)) return 'horns';
  if (['야수', '수인'].includes(race)) return 'ears';
  if (['천사', '신수', '정령'].includes(race)) return 'halo';
  if (['골렘', '고대 병기'].includes(race)) return 'none';
  return 'none';
}

function Sigil({ attr, color }: { attr: string; color: string }) {
  const c = { fill: 'none', stroke: color, strokeWidth: 1.6, strokeLinejoin: 'round' as const };
  if (attr === '불')
    return (
      <g {...c}>
        <path d="M0 -34 q18 20 12 40 q-4 14 -12 18 q-8 -4 -12 -18 q-6 -20 12 -40 Z" />
        <path d="M0 -12 q8 10 5 20 q-3 8 -5 10 q-2 -2 -5 -10 q-3 -10 5 -20 Z" opacity="0.7" />
        <circle cx="0" cy="46" r="26" />
      </g>
    );
  if (attr === '물')
    return (
      <g {...c}>
        <path d="M-34 10 q17 -20 34 0 q17 20 34 0" />
        <path d="M-34 30 q17 -20 34 0 q17 20 34 0" opacity="0.75" />
        <path d="M0 -38 q16 22 12 38 q-4 12 -12 14 q-8 -2 -12 -14 q-4 -16 12 -38 Z" />
      </g>
    );
  if (attr === '자연')
    return (
      <g {...c}>
        <path d="M0 40 L0 -30" />
        <path d="M0 4 q-30 -4 -34 -30 q28 0 34 30 Z" />
        <path d="M0 20 q30 -4 34 -30 q-28 0 -34 30 Z" opacity="0.8" />
        <circle cx="0" cy="44" r="6" />
      </g>
    );
  if (attr === '번개')
    return (
      <g {...c}>
        <path d="M8 -42 L-16 4 L2 6 L-8 42 L22 -8 L2 -10 Z" />
        <circle cx="0" cy="0" r="44" opacity="0.45" />
      </g>
    );
  if (attr === '빛')
    return (
      <g {...c}>
        <circle cx="0" cy="0" r="14" />
        {Array.from({ length: 12 }, (_, i) => {
          const a = (i * Math.PI) / 6;
          return <path key={i} d={`M${Math.cos(a) * 22} ${Math.sin(a) * 22} L${Math.cos(a) * 40} ${Math.sin(a) * 40}`} opacity="0.8" />;
        })}
      </g>
    );
  if (attr === '어둠')
    return (
      <g {...c}>
        <path d="M8 -34 a34 34 0 1 0 0 68 a26 26 0 1 1 0 -68 Z" />
        <circle cx="26" cy="-16" r="3.5" fill={color} opacity="0.8" />
      </g>
    );
  if (attr === '대지')
    return (
      <g {...c}>
        <path d="M-40 34 L-10 -14 L6 8 L20 -10 L40 34 Z" />
        <path d="M-40 34 L40 34" opacity="0.6" />
        <path d="M-16 34 L-2 12 L10 34" opacity="0.5" />
      </g>
    );
  if (attr === '바람')
    return (
      <g {...c}>
        <path d="M-40 -16 q26 -14 44 0 q10 8 -2 12 q-12 4 -18 -4" />
        <path d="M-34 8 q22 16 44 4" opacity="0.8" />
        <path d="M-26 30 q18 12 34 2" opacity="0.6" />
      </g>
    );
  // 공허
  return (
    <g {...c}>
      <path d="M0 -40 a40 40 0 1 0 0.1 0" strokeDasharray="16 10" />
      <circle cx="0" cy="0" r="18" opacity="0.7" />
      <path d="M0 -18 L0 18" opacity="0.5" />
    </g>
  );
}

type PropKind = 'spear' | 'bow' | 'staff' | 'dagger' | 'sword' | 'shield' | 'orb';

function propOf(job: string): PropKind {
  if (/(창병|보병|궁수|정찰)/.test(job)) return 'bow';
  if (/(마법|술사|마녀|예언|재생|신수|신$)/.test(job)) return 'staff';
  if (/(도적|암살|추격|집행)/.test(job)) return 'dagger';
  if (/(수호|방패|기사|거북)/.test(job)) return 'shield';
  if (/(무사|검사|여전사|군주|전사|해골왕|절대군주)/.test(job)) return 'sword';
  if (/(공허|용|독룡)/.test(job)) return 'orb';
  return 'sword';
}

function Prop({ p, kind }: { p: Palette; kind: PropKind }) {
  const rim = RIM(p);
  // 무기는 몸 뒤쪽에 비스듬히 — 실루엣이 '십자'로 보이지 않도록 각도를 준다.
  if (kind === 'spear')
    return (
      <g>
        <path d="M204 116 L226 372" stroke={p.figure} strokeWidth="5" strokeLinecap="round" />
        <path d="M204 116 L226 372" {...rim} />
        <path d="M198 122 l10 -30 l10 30 Z" fill={p.figure} stroke={p.rim} strokeOpacity="0.4" />
      </g>
    );
  if (kind === 'bow')
    return (
      <g>
        <path d="M202 140 q40 62 0 128" stroke={p.figure} strokeWidth="5" fill="none" />
        <path d="M202 140 q40 62 0 128" {...rim} />
        <path d="M202 140 L206 268" stroke={p.rim} strokeOpacity="0.45" strokeWidth="0.9" />
      </g>
    );
  if (kind === 'staff')
    return (
      <g>
        <path d="M214 156 L222 368" stroke={p.figure} strokeWidth="4.5" />
        <path d="M214 156 L222 368" {...rim} />
        <circle cx="212" cy="146" r="9" fill={p.figure} />
        <circle cx="212" cy="146" r="9" {...rim} strokeOpacity="0.55" />
        <circle cx="212" cy="146" r="3.6" fill={p.glow} opacity="0.85" />
      </g>
    );
  if (kind === 'dagger')
    return (
      <g>
        <path d="M186 258 L210 214" stroke={p.figure} strokeWidth="6" strokeLinecap="round" />
        <path d="M186 258 L210 214" {...rim} />
        <path d="M196 266 L176 300" stroke={p.figure} strokeWidth="5" strokeLinecap="round" opacity="0.9" />
      </g>
    );
  if (kind === 'shield')
    return (
      <g>
        <path d="M188 208 q22 10 22 44 q0 44 -22 62 q-22 -18 -22 -62 q0 -34 22 -44 Z" fill={p.figure} />
        <path d="M188 208 q22 10 22 44 q0 44 -22 62" {...rim} strokeOpacity="0.4" />
        <path d="M188 226 q10 34 0 62" stroke={p.cloth} strokeOpacity="0.5" fill="none" />
      </g>
    );
  if (kind === 'orb')
    return (
      <g>
        <circle cx="206" cy="208" r="13" fill={p.figure} />
        <circle cx="206" cy="208" r="13" {...rim} strokeOpacity="0.5" />
        <circle cx="206" cy="208" r="20" fill={p.glow} opacity="0.12" />
        <circle cx="206" cy="208" r="5" fill={p.glow} opacity="0.75" />
      </g>
    );
  return (
    <g>
      <path d="M206 150 L222 344" stroke={p.figure} strokeWidth="6" strokeLinecap="round" />
      <path d="M206 150 L222 344" {...rim} />
      <path d="M200 176 L219 182" stroke={p.figure} strokeWidth="5" strokeLinecap="round" />
    </g>
  );
}

type BodyKind = 'armored' | 'hooded' | 'cloaked';

function bodyOf(roleKey: string, job: string): BodyKind {
  if (/(수호|방패|기사|군주|왕|전사|여전사)/.test(job) || roleKey === 'tank') return 'armored';
  if (/(도적|암살|추격|정찰|궁수)/.test(job) || roleKey === 'ranged') return 'cloaked';
  return 'hooded';
}

function Humanoid({ p, variant, roleKey, job, trait }: { p: Palette; variant: number; roleKey: string; job: string; trait: Trait }) {
  const rim = RIM(p);
  const body = bodyOf(roleKey, job);
  const prop = propOf(job);

  if (body === 'armored')
    return (
      <g>
        <ellipse cx="150" cy="390" rx="84" ry="12" fill="#030807" opacity="0.7" />
        {/* 다리·하의 */}
        <path d="M126 300 l48 0 l6 84 l-22 0 l-4 -54 l-8 54 l-20 0 Z" fill={p.figure} />
        {/* 몸통·흉갑 */}
        <path d="M150 148 q32 4 38 40 q7 44 2 118 l-80 0 q-5 -74 2 -118 q6 -36 38 -40 Z" fill={p.figure} />
        <path d="M150 148 q32 4 38 40 q7 44 2 118" {...rim} strokeOpacity="0.32" />
        {/* 어깨 갑주 */}
        <path d="M112 160 q-18 8 -20 40 l30 10 q4 -30 16 -42 Z" fill={p.figure} />
        <path d="M188 160 q18 8 20 40 l-30 10 q-4 -30 -16 -42 Z" fill={p.figure} />
        <path d="M112 160 q-18 8 -20 40" {...rim} strokeOpacity="0.4" />
        <path d="M188 160 q18 8 20 40" {...rim} strokeOpacity="0.4" />
        {/* 허리띠 */}
        <path d="M114 258 l72 0 l0 12 l-72 0 Z" fill={p.cloth} opacity="0.55" />
        {/* 투구 */}
        <path d="M150 78 q27 2 30 30 q2 16 -4 26 l-12 8 l-14 0 l-12 -8 q-6 -10 -4 -26 q3 -28 16 -30 Z" fill={p.figure} />
        <path d="M150 78 q27 2 30 30 q2 16 -4 26" {...rim} strokeOpacity="0.5" />
        {/* 투구 깃 */}
        <path d="M150 78 q-6 -20 2 -28 q10 -10 20 -4 q-14 6 -16 32 Z" fill={p.figure} stroke={p.rim} strokeOpacity="0.35" />
        {trait === 'horns' && (
          <g fill={p.figure} stroke={p.rim} strokeOpacity="0.45">
            <path d="M130 84 q-14 -26 0 -36 q2 16 10 22 Z" />
            <path d="M170 84 q14 -26 0 -36 q-2 16 -10 22 Z" />
          </g>
        )}
        {trait === 'halo' && <circle cx="150" cy="62" r="26" fill="none" stroke={p.rim} strokeOpacity="0.5" />}
        {/* 바이저 그림자 */}
        <path d="M134 108 l34 0 l-2 7 l-30 0 Z" fill={p.rim} opacity="0.35" />
        <Prop p={p} kind={prop} />
      </g>
    );

  if (body === 'cloaked')
    return (
      <g>
        <ellipse cx="150" cy="390" rx="72" ry="11" fill="#030807" opacity="0.7" />
        {/* 망토 (한쪽으로 휘날림) */}
        <path d="M150 130 q46 22 54 96 q6 62 -14 158 l-40 -6 q16 -78 6 -140 q-6 -44 -18 -60 Z" fill={p.figure} opacity="0.97" />
        <path d="M150 130 q46 22 54 96 q6 62 -14 158" {...rim} strokeOpacity="0.28" />
        {/* 몸 */}
        <path d="M150 152 q22 6 25 46 q4 60 -2 132 l-46 0 q-6 -72 -2 -132 q3 -40 25 -46 Z" fill={p.figure} />
        {/* 후드 */}
        <path d="M150 84 q22 4 24 30 q1 18 -8 26 l-16 8 l-16 -8 q-9 -8 -8 -26 q2 -26 24 -30 Z" fill={p.figure} />
        <path d="M126 104 q22 12 48 0" {...rim} strokeOpacity="0.4" />
        {/* 어깨 망토 걸침 */}
        <path d="M124 156 q-14 10 -16 34 l22 8 q4 -26 14 -40 Z" fill={p.figure} />
        <Prop p={p} kind={prop} />
      </g>
    );

  return (
    <g>
      <ellipse cx="150" cy="390" rx="76" ry="11" fill="#030807" opacity="0.7" />
      {/* 로브 (아래로 퍼지는 종 모양) */}
      <path d="M150 150 q40 6 50 54 q10 52 -6 186 l-88 0 q-16 -134 -6 -186 q10 -48 50 -54 Z" fill={p.figure} />
      <path d="M150 150 q40 6 50 54 q10 52 -6 186" {...rim} strokeOpacity="0.3" />
      <path d="M150 168 q18 10 20 46 q2 40 -4 96 l-32 0 q-6 -56 -4 -96 q2 -36 20 -46 Z" fill={p.cloth} opacity="0.28" />
      {/* 소매 */}
      <path d="M112 168 q-22 16 -26 62 l26 10 q6 -40 16 -56 Z" fill={p.figure} />
      <path d="M188 168 q22 16 26 62 l-26 10 q-6 -40 -16 -56 Z" fill={p.figure} />
      <path d="M112 168 q-22 16 -26 62" {...rim} strokeOpacity="0.35" />
      {/* 두건 */}
      <path d="M150 82 q28 4 30 32 q1 20 -10 28 q-10 8 -20 8 q-10 0 -20 -8 q-11 -8 -10 -28 q2 -28 30 -32 Z" fill={p.figure} />
      <path d="M150 82 q28 4 30 32 q1 20 -10 28" {...rim} strokeOpacity="0.45" />
      <path d="M132 118 q18 10 36 0 q-6 16 -18 16 q-12 0 -18 -16 Z" fill="#050b09" opacity="0.85" />
      {/* 종족 장식 */}
      {trait === 'horns' && (
        <g fill={p.figure} stroke={p.rim} strokeOpacity="0.45">
          <path d="M128 86 q-14 -28 0 -38 q2 16 10 24 Z" />
          <path d="M172 86 q14 -28 0 -38 q-2 16 -10 24 Z" />
        </g>
      )}
      {trait === 'halo' && <circle cx="150" cy="66" r="26" fill="none" stroke={p.rim} strokeOpacity="0.5" />}
      {trait === 'ears' && (
        <g fill={p.figure} stroke={p.rim} strokeOpacity="0.4">
          <path d="M128 96 q-12 -26 2 -32 q4 14 10 20 Z" />
          <path d="M172 96 q12 -26 -2 -32 q-4 14 -10 20 Z" />
        </g>
      )}
      <Prop p={p} kind={prop} />
    </g>
  );
}

function Beast({ p, variant, role, job }: Fig & { job: string }) {
  const rim = RIM(p);
  return (
    <g>
      <ellipse cx="150" cy="392" rx="82" ry="12" fill="#030807" opacity="0.7" />
      {/* 꼬리 */}
      <path d="M198 330 q50 -14 42 -70 q-5 -34 -30 -40 q19 27 6 56 q-9 21 -26 27 Z" fill={p.figure} stroke={p.rim} strokeOpacity="0.3" />
      {/* 몸통 */}
      <path d="M150 182 q46 7 53 72 q6 58 -10 122 l-86 0 q-16 -64 -10 -122 q7 -65 53 -72 Z" fill={p.figure} />
      <path d="M150 182 q46 7 53 72 q6 58 -10 122" {...rim} strokeOpacity="0.3" />
      {/* 갈기 */}
      <path d="M150 104 q-44 6 -48 38 q24 -22 48 -20 q24 -2 48 20 q-4 -32 -48 -38 Z" fill={p.figure} stroke={p.rim} strokeOpacity="0.35" />
      {/* 머리 (측면 주둥이, 눈 없음) */}
      <path d="M150 116 q30 3 34 30 q3 18 -10 26 q-8 6 -18 8 l-16 14 l-10 -4 q-12 -10 -14 -26 q-3 -28 14 -40 q8 -6 20 -8 Z" fill={p.figure} />
      <path d="M150 186 q22 -6 26 -26 q-12 12 -26 12 q-14 0 -26 -12 q4 22 26 26 Z" fill={p.figure} opacity="0.85" />
      {/* 귀 */}
      <path d="M115 126 q-8 -40 13 -46 q6 22 16 34 Z" fill={p.figure} stroke={p.rim} strokeOpacity="0.4" />
      <path d="M185 126 q8 -40 -13 -46 q-6 22 -16 34 Z" fill={p.figure} stroke={p.rim} strokeOpacity="0.4" />
      {/* 턱선 하이라이트 */}
      <path d="M170 150 q8 8 6 20" {...rim} strokeOpacity="0.4" />
      {variant === 0 && <path d="M150 196 q-6 16 0 26 q6 -10 0 -26 Z" fill={p.figure} />}
      <Prop p={p} kind={propOf(job)} />
    </g>
  );
}

function Dragon({ p, variant, role, job }: Fig & { job: string }) {
  const rim = RIM(p);
  return (
    <g>
      <ellipse cx="150" cy="392" rx="86" ry="12" fill="#030807" opacity="0.7" />
      {/* 날개 */}
      <path d="M124 212 q-68 -52 -80 4 q32 8 46 32 q10 18 20 42 Z" fill={p.figure} />
      <path d="M176 212 q68 -52 80 4 q-32 8 -46 32 q-10 18 -20 42 Z" fill={p.figure} />
      <path d="M124 212 q-68 -52 -80 4" {...rim} strokeOpacity="0.32" />
      <path d="M176 212 q68 -52 80 4" {...rim} strokeOpacity="0.32" />
      <path d="M116 220 q-34 -14 -46 6" stroke={p.rim} strokeOpacity="0.3" fill="none" />
      <path d="M184 220 q34 -14 46 6" stroke={p.rim} strokeOpacity="0.3" fill="none" />
      {/* 몸통 */}
      <path d="M150 154 q24 5 29 46 q9 64 -4 122 l-50 0 q-13 -58 -4 -122 q5 -41 29 -46 Z" fill={p.figure} />
      <path d="M150 154 q24 5 29 46 q9 64 -4 122" {...rim} strokeOpacity="0.32" />
      {[0, 1, 2, 3, 4].map((i) => (
        <path key={i} d={`M${128 + (i % 2) * 6} ${244 + i * 16} q7 8 14 0`} stroke={p.rim} strokeOpacity="0.28" fill="none" />
      ))}
      {/* 머리 */}
      <path d="M150 92 q30 6 30 36 q0 27 -30 33 q-30 -6 -30 -33 q0 -30 30 -36 Z" fill={p.figure} />
      {/* 뿔 */}
      <path d="M127 96 q-14 -32 5 -42 q2 19 12 27 Z" fill={p.figure} stroke={p.rim} strokeOpacity="0.45" />
      <path d="M173 96 q14 -32 -5 -42 q-2 19 -12 27 Z" fill={p.figure} stroke={p.rim} strokeOpacity="0.45" />
      {/* 주둥이 측면 */}
      <path d="M150 90 q30 6 32 32 q1 16 -12 24 l-20 6 l-12 -8 q-14 -10 -14 -26 q0 -22 26 -28 Z" fill={p.figure} />
      <path d="M168 122 q10 6 10 18" {...rim} strokeOpacity="0.45" />
      {variant === 1 && <circle cx="150" cy="120" r="46" fill="none" stroke={p.rim} strokeOpacity="0.2" />}
      <Prop p={p} kind={propOf(job)} />
    </g>
  );
}

function Spirit({ p, variant, role, job }: Fig & { job: string }) {
  const rim = RIM(p);
  return (
    <g>
      <circle cx="150" cy="176" r="92" fill="none" stroke={p.rim} strokeOpacity="0.22" />
      <circle cx="150" cy="176" r="70" fill="none" stroke={p.rim} strokeOpacity="0.14" />
      <ellipse cx="150" cy="388" rx="54" ry="10" fill="#030807" opacity="0.55" />
      {/* 빛무리 몸 */}
      <path d="M150 186 q36 12 40 74 q3 60 -9 96 l-62 0 q-12 -36 -9 -96 q4 -62 40 -74 Z" fill={p.figure} opacity="0.94" />
      <path d="M150 186 q36 12 40 74 q3 60 -9 96" {...rim} strokeOpacity="0.3" />
      {/* 내부 발광 */}
      <path d="M150 208 q18 10 19 54 l0 66 l-38 0 l0 -66 q1 -44 19 -54 Z" fill={p.glow} opacity="0.14" />
      {/* 머리 (후드 실루엣, 얼굴 없음) */}
      <path d="M150 116 q24 2 27 28 q2 18 -10 26 l-17 8 l-17 -8 q-12 -8 -10 -26 q3 -26 27 -28 Z" fill={p.figure} />
      {/* 잎 장식 */}
      <g fill={p.figure} stroke={p.rim} strokeOpacity="0.4">
        <path d="M150 108 q-9 -18 0 -26 q9 8 0 26 Z" />
        <path d="M119 130 q-18 -9 -24 3 q14 8 24 -3 Z" />
        <path d="M181 130 q18 -9 24 3 q-14 8 -24 -3 Z" />
      </g>
      <path d="M150 132 q16 2 20 16" {...rim} strokeOpacity="0.45" />
      {variant === 0 && (
        <g stroke={p.rim} strokeOpacity="0.35" fill="none">
          <path d="M112 214 q-26 26 -22 70" />
          <path d="M188 214 q26 26 22 70" />
        </g>
      )}
      {variant === 2 && <circle cx="150" cy="150" r="44" fill={p.glow} opacity="0.1" />}
      <Prop p={p} kind={propOf(job)} />
    </g>
  );
}

function Construct({ p, variant, role, job }: Fig & { job: string }) {
  const rim = RIM(p);
  return (
    <g>
      <ellipse cx="150" cy="392" rx="76" ry="12" fill="#030807" opacity="0.7" />
      {/* 몸통 */}
      <path d="M120 176 l60 0 l11 74 l-9 108 l-64 0 l-9 -108 Z" fill={p.figure} />
      <path d="M120 176 l60 0 l11 74 l-9 108" {...rim} strokeOpacity="0.32" />
      {/* 팔 */}
      <path d="M114 186 l-22 20 l10 80 l20 -6 Z" fill={p.figure} stroke={p.rim} strokeOpacity="0.25" />
      <path d="M186 186 l22 20 l-10 80 l-20 -6 Z" fill={p.figure} stroke={p.rim} strokeOpacity="0.25" />
      {/* 머리 */}
      <path d="M126 118 l48 0 l8 46 l-64 0 Z" fill={p.figure} />
      <path d="M126 118 l48 0 l8 46" {...rim} strokeOpacity="0.34" />
      {/* 문양 (발광) */}
      <circle cx="150" cy="222" r="13" fill="none" stroke={p.glow} strokeOpacity="0.65" />
      <circle cx="150" cy="222" r="4" fill={p.glow} opacity="0.9" />
      <rect x="130" y="132" width="40" height="6" rx="3" fill={p.glow} opacity="0.7" />
      {variant === 1 && <path d="M141 172 q10 20 4 40 q-4 18 6 30" stroke={p.glow} strokeOpacity="0.3" fill="none" />}
      {variant === 2 && (
        <g fill="#7fae6a" opacity="0.45">
          <circle cx="128" cy="166" r="5" />
          <circle cx="176" cy="302" r="7" />
        </g>
      )}
      <Prop p={p} kind={propOf(job)} />
    </g>
  );
}

export function CardArt({ ch, className }: { ch: Character; className?: string }) {
  // V6.4: public/art/{id}.webp 가 있으면 자동 사용하고, 없으면 기존 원화, 그것도 없으면 데이터 아트.
  const [attempt, setAttempt] = useState(0);
  useEffect(() => setAttempt(0), [ch.id]);
  const base = import.meta.env.BASE_URL || '/';
  const candidates = [
    ART_IDS.has(ch.id) ? `${base}art/${ch.id}.webp` : null,
    ch.art ? `${base}${ch.art}` : null,
  ].filter(Boolean) as string[];
  if (attempt < candidates.length) {
    return (
      <div className={className} style={{ width: '100%', height: '100%' }}>
        <img
          src={candidates[attempt]}
          alt={`${ch.name} 일러스트`}
          loading="lazy"
          onError={() => setAttempt((a) => a + 1)}
          style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 16%' }}
        />
      </div>
    );
  }
  return <CardArtSVG ch={ch} className={className} />;
}
