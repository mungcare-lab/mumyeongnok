// 무명록 V6.2 — 유물 30종 · 6슬롯 · 5세트 (프로토타입)
// 등급 N·R·SR·SSR·UR·LR 각 5종 = 30종, 슬롯별 5종(전투/수호/생명/신속/마력/특수).
// 유물은 카드 캐릭터에 장착해 능력치·고유 효과를 부여한다(외형·일러스트는 변경하지 않는다).
// 정식 출시 목표는 300종이며, 프로토타입은 30종만 실제 획득·제작·장착에 연결한다.
import type { Grade } from './characters';

export const RELIC_SLOTS = [
  { index: 0, key: 'combat', name: '전투', glyph: '⚔', desc: '공격력 · 치명타 · 치명타 피해' },
  { index: 1, key: 'guard', name: '수호', glyph: '⛨', desc: '방어력 · 피해 감소' },
  { index: 2, key: 'life', name: '생명', glyph: '❁', desc: '최대 체력 · 회복 효과' },
  { index: 3, key: 'swift', name: '신속', glyph: '≫', desc: '행동 속도 · 명중 · 회피' },
  { index: 4, key: 'arcane', name: '마력', glyph: '✦', desc: '스킬 강화 · 상태이상 효과' },
  { index: 5, key: 'special', name: '특수', glyph: '❖', desc: '고유 능력 · 조건부 전투 효과' },
] as const;

export const RELIC_SLOT_COUNT = RELIC_SLOTS.length;

export interface RelicStats {
  healBoost?: number;
  atkPct?: number;
  defPct?: number;
  hpPct?: number;
  spdPct?: number;
  crit?: number;
  critDmg?: number;
  acc?: number;
  eva?: number;
  effHit?: number;
  effRes?: number;
}

export type RelicEffectKind =
  | 'dmgReduce' | 'lifesteal' | 'healBoost' | 'shieldStart' | 'firstStrike'
  | 'bossDamage' | 'ultimateBoost' | 'counter' | 'cooldownCut' | 'execute'
  | 'cleanse' | 'resolveGain' | 'reviveOnce' | 'regen' | 'statusHit';

export interface RelicEffect {
  kind: RelicEffectKind;
  value: number;
  desc: string;
}

export interface RelicSetBonus {
  pieces: 2 | 4 | 6;
  stats?: RelicStats;
  effects?: RelicEffect[];
  desc: string;
}

export interface RelicSet {
  id: string;
  name: string;
  concept: string;
  bonuses: RelicSetBonus[];
}

export interface CraftCost {
  material: string;
  qty: number;
}

export interface RelicDef {
  id: string;
  name: string;
  grade: Grade;
  slot: number;
  set: string;
  glyph: string;
  lore: string;
  stats: RelicStats;
  effects: RelicEffect[];
  craft: { materials: CraftCost[]; gold: number };
  /** 보스 전용(드롭·제작 모두 보스 재료 필요) */
  bossOnly?: boolean;
}

export const RELIC_SETS: RelicSet[] = [
  {
    id: 'set_berserker', name: '광전사의 기억', concept: '공격력 강화',
    bonuses: [
      { pieces: 2, stats: { atkPct: 5 }, desc: '2세트 — 공격력 +5%' },
      { pieces: 4, stats: { critDmg: 12 }, effects: [{ kind: 'execute', value: 5, desc: '적 체력 30% 이하 대상 피해 +5%' }], desc: '4세트 — 치명타 피해 +12%, 처형 피해 +5%' },
      { pieces: 6, stats: { atkPct: 12 }, effects: [{ kind: 'ultimateBoost', value: 10, desc: '궁극기 피해 +10%' }], desc: '6세트 — 공격력 +12%, 궁극기 피해 +10%' },
    ],
  },
  {
    id: 'set_guardian', name: '불멸의 수호자', concept: '방어 및 피해 감소',
    bonuses: [
      { pieces: 2, stats: { defPct: 6 }, desc: '2세트 — 방어력 +6%' },
      { pieces: 4, effects: [{ kind: 'dmgReduce', value: 5, desc: '받는 피해 -5%' }], desc: '4세트 — 받는 피해 -5%' },
      { pieces: 6, effects: [{ kind: 'reviveOnce', value: 20, desc: '전투당 1회, 사망 시 최대 체력 20%로 부활' }], desc: '6세트 — 전투당 1회 20% 부활' },
    ],
  },
  {
    id: 'set_forest', name: '생명의 숲', concept: '체력 및 회복',
    bonuses: [
      { pieces: 2, stats: { hpPct: 6 }, desc: '2세트 — 최대 체력 +6%' },
      { pieces: 4, stats: { effRes: 5 }, effects: [{ kind: 'healBoost', value: 12, desc: '받는 회복 +12%' }], desc: '4세트 — 상태이상 저항 +5, 회복량 +12%' },
      { pieces: 6, effects: [{ kind: 'regen', value: 2, desc: '라운드마다 최대 체력 2% 재생' }], desc: '6세트 — 라운드당 2% 재생' },
    ],
  },
  {
    id: 'set_storm', name: '폭풍의 인도자', concept: '행동 속도',
    bonuses: [
      { pieces: 2, stats: { spdPct: 5 }, desc: '2세트 — 행동 속도 +5%' },
      { pieces: 4, stats: { eva: 5 }, effects: [{ kind: 'firstStrike', value: 15, desc: '전투 시작 시 행동 게이지 +15' }], desc: '4세트 — 회피 +5, 시작 게이지 +15' },
      { pieces: 6, effects: [{ kind: 'resolveGain', value: 15, desc: '결의 획득 +15%' }], desc: '6세트 — 결의 획득 +15%' },
    ],
  },
  {
    id: 'set_seamstress', name: '봉합자의 서약', concept: '팀 연계 강화',
    bonuses: [
      { pieces: 2, stats: { effRes: 8 }, desc: '2세트 — 상태이상 저항 +8' },
      { pieces: 4, effects: [{ kind: 'cleanse', value: 1, desc: '라운드마다 아군 1인의 상태이상 1개 정화' }], desc: '4세트 — 라운드당 정화 1회' },
      { pieces: 6, stats: { atkPct: 8, defPct: 8 }, effects: [{ kind: 'cooldownCut', value: 1, desc: '액티브 쿨타임 -1' }], desc: '6세트 — 공격·방어 +8%, 액티브 쿨타임 -1' },
    ],
  },
];

export const RELIC_SET_BY_ID: Record<string, RelicSet> = Object.fromEntries(
  RELIC_SETS.map((s) => [s.id, s]),
);

const mkEffect = (kind: RelicEffectKind, value: number, desc: string): RelicEffect => ({ kind, value, desc });

/** 등급·슬롯별 제작 재료 — 같은 등급이라도 슬롯에 따라 재료 구성이 다르다. */
export function craftFor(grade: Grade, slot: number): { materials: CraftCost[]; gold: number } {
  const slotBase: Record<number, { n: string; r: string; sr: string; ssr: string }> = {
    0: { n: 'mat_leather', r: 'mat_silver', sr: 'mat_dragonscale', ssr: 'mat_relicshard' },
    1: { n: 'mat_bone', r: 'mat_silver', sr: 'mat_alloy', ssr: 'mat_ancientcrystal' },
    2: { n: 'mat_herb', r: 'mat_rareherb', sr: 'mat_manacrystal', ssr: 'mat_ancientcrystal' },
    3: { n: 'mat_leather', r: 'mat_spiritdust', sr: 'mat_manacrystal', ssr: 'mat_relicshard' },
    4: { n: 'mat_crystal', r: 'mat_manastone', sr: 'mat_elitecore', ssr: 'mat_ancientcrystal' },
    5: { n: 'mat_wood', r: 'mat_manastone', sr: 'mat_elitecore', ssr: 'mat_relicshard' },
  };
  const b = slotBase[slot];
  const table: Record<Grade, { materials: CraftCost[]; gold: number }> = {
    N: { materials: [{ material: 'mat_iron', qty: 2 }, { material: b.n, qty: 2 }], gold: 600 },
    R: { materials: [{ material: 'mat_silver', qty: 3 }, { material: b.r, qty: 3 }, { material: b.n, qty: 4 }], gold: 1800 },
    SR: { materials: [{ material: 'mat_elitecore', qty: 3 }, { material: b.sr, qty: 3 }, { material: b.r, qty: 5 }], gold: 4500 },
    SSR: { materials: [{ material: 'mat_ancientcrystal', qty: 3 }, { material: b.ssr, qty: 3 }, { material: b.sr, qty: 6 }], gold: 11000 },
    UR: { materials: [{ material: 'mat_holyore', qty: 3 }, { material: 'mat_guardiancore', qty: 2 }, { material: b.ssr, qty: 5 }], gold: 28000 },
    LR: { materials: [{ material: 'mat_guardiancore', qty: 4 }, { material: 'mat_epochshard', qty: 3 }, { material: 'mat_originstone', qty: 2 }], gold: 70000 },
  };
  const picked = table[grade];
  // 같은 재료가 두 번 들어가면 수량을 합친다
  const merged = new Map<string, number>();
  for (const c of picked.materials) merged.set(c.material, (merged.get(c.material) ?? 0) + c.qty);
  return { materials: [...merged.entries()].map(([material, qty]) => ({ material, qty })), gold: picked.gold };
}

interface RelicSeed {
  slot: number;
  set: string;
  name: string;
  glyph: string;
  lore: string;
  grade: Grade;
  stats: RelicStats;
  effects: RelicEffect[];
}

const SEEDS: RelicSeed[] = [
  /* ── 광전사의 기억 ── */
  {
    slot: 0, set: 'set_berserker', name: '분노의 대검', glyph: '⚔', grade: 'N',
    lore: '싸움에서 부러진 대검의 날. 아직도 분노를 기억한다.', stats: { atkPct: 6 }, effects: [],
  },
  {
    slot: 1, set: 'set_berserker', name: '핏빛 방패', glyph: '⛨', grade: 'R',
    lore: '주인이 죽은 뒤에도 버티다 만 방패. 피가 마르지 않는다.', stats: { defPct: 8, effRes: 3 }, effects: [],
  },
  {
    slot: 2, set: 'set_berserker', name: '심장의 북', glyph: '❁', grade: 'SR',
    lore: '광전사의 심장을 가죽에 얹어 만든 북. 치면 심장이 뛴다.',
    stats: { hpPct: 10, healBoost: 6 }, effects: [mkEffect('regen', 1, '라운드마다 최대 체력 1% 재생')],
  },
  {
    slot: 3, set: 'set_berserker', name: '질주의 장화', glyph: '≫', grade: 'SSR',
    lore: '땅을 차면 흙이 끊긴 채로 남는다는 장화.', stats: { spdPct: 11, acc: 6 }, effects: [mkEffect('firstStrike', 20, '전투 시작 시 행동 게이지 +20')],
  },
  {
    slot: 4, set: 'set_berserker', name: '전투의 서', glyph: '✦', grade: 'UR',
    lore: '싸움만을 기록한 서. 페이지마다 함성이 남아 있다.',
    stats: { atkPct: 11, crit: 5, critDmg: 12, effHit: 6 },
    effects: [mkEffect('ultimateBoost', 12, '궁극기 피해 +12%'), mkEffect('cooldownCut', 1, '액티브 쿨타임 -1')],
  },
  {
    slot: 5, set: 'set_berserker', name: '광기의 가면', glyph: '❖', grade: 'LR',
    lore: '쓰면 모든 것을 잊고 싸우게 되는 가면. 벗으면 이름도 잊는다.',
    stats: { atkPct: 14, defPct: 8, hpPct: 8, spdPct: 6 },
    effects: [mkEffect('lifesteal', 10, '가한 피해의 10% 회복'), mkEffect('execute', 12, '적 체력 30% 이하 대상 피해 +12%')],
  },

  /* ── 불멸의 수호자 ── */
  {
    slot: 0, set: 'set_guardian', name: '수호의 검', glyph: '⚔', grade: 'R',
    lore: '문을 지키던 기사의 검. 베는 것보다 막는 데 익숙하다.', stats: { atkPct: 6, defPct: 4 }, effects: [],
  },
  {
    slot: 1, set: 'set_guardian', name: '불멸의 방패', glyph: '⛨', grade: 'SR',
    lore: '한 번도 뚫린 적 없는 방패. 그 주인은 방패만 남았다.',
    stats: { defPct: 10, hpPct: 5, effRes: 5 }, effects: [mkEffect('dmgReduce', 3, '받는 피해 -3%')],
  },
  {
    slot: 2, set: 'set_guardian', name: '생명의 성배', glyph: '❁', grade: 'SSR',
    lore: '마시면 상처가 닫히는 성배. 그러나 목마름은 남는다.',
    stats: { hpPct: 13, healBoost: 10, effRes: 5 }, effects: [mkEffect('regen', 1.5, '라운드마다 최대 체력 1.5% 재생')],
  },
  {
    slot: 3, set: 'set_guardian', name: '파수꾼의 신발', glyph: '≫', grade: 'UR',
    lore: '제자리에서만 움직이는 신발. 그 자리를 지키는 힘이 있다.',
    stats: { spdPct: 10, eva: 6, effRes: 6 }, effects: [mkEffect('dmgReduce', 4, '받는 피해 -4%')],
  },
  {
    slot: 4, set: 'set_guardian', name: '수호의 서', glyph: '✦', grade: 'LR',
    lore: '지켜야 할 것들의 이름을 적은 서. 이름이 지워지지 않는 한 무너지지 않는다.',
    stats: { defPct: 12, effRes: 10, hpPct: 10, effHit: 6 },
    effects: [mkEffect('shieldStart', 15, '전투 시작 시 최대 체력 15% 보호막'), mkEffect('counter', 12, '피격 시 공격력 12% 반격')],
  },
  {
    slot: 5, set: 'set_guardian', name: '망각의 부적', glyph: '❖', grade: 'N',
    lore: '잊고 싶은 것을 대신 기억해 주는 부적.', stats: { hpPct: 4, defPct: 3 }, effects: [],
  },

  /* ── 생명의 숲 ── */
  {
    slot: 0, set: 'set_forest', name: '숲의 가지검', glyph: '⚔', grade: 'SR',
    lore: '베인 자리에 새순이 돋는 가지검. 상처와 회복이 함께 있다.',
    stats: { atkPct: 10, crit: 4, hpPct: 4 }, effects: [mkEffect('lifesteal', 5, '가한 피해의 5% 회복')],
  },
  {
    slot: 1, set: 'set_forest', name: '이끼 방패', glyph: '⛨', grade: 'SSR',
    lore: '수백 년을 숲에 세워 둔 방패. 이끼가 방어를 대신한다.',
    stats: { defPct: 12, hpPct: 8, effRes: 6 }, effects: [mkEffect('dmgReduce', 4, '받는 피해 -4%')],
  },
  {
    slot: 2, set: 'set_forest', name: '생명의 씨앗', glyph: '❁', grade: 'UR',
    lore: '땅에 심지 않아도 스스로 자라는 씨앗. 소지자의 체력을 키운다.',
    stats: { hpPct: 16, healBoost: 15, effRes: 6, defPct: 5 },
    effects: [mkEffect('regen', 2, '라운드마다 최대 체력 2% 재생'), mkEffect('reviveOnce', 20, '전투당 1회, 사망 시 최대 체력 20%로 부활')],
  },
  {
    slot: 3, set: 'set_forest', name: '사슴의 발굽', glyph: '≫', grade: 'LR',
    lore: '숲을 가로지른 사슴의 발굽. 밟은 자리에서 풀이 자란다.',
    stats: { spdPct: 14, eva: 8, hpPct: 8, healBoost: 10 },
    effects: [mkEffect('regen', 2, '라운드마다 최대 체력 2% 재생'), mkEffect('firstStrike', 25, '전투 시작 시 행동 게이지 +25')],
  },
  {
    slot: 4, set: 'set_forest', name: '자연의 노래', glyph: '✦', grade: 'N',
    lore: '부르면 잠시 상처가 아무는 노래가 담긴 악보.', stats: { atkPct: 4, effHit: 3 }, effects: [],
  },
  {
    slot: 5, set: 'set_forest', name: '정령의 핵', glyph: '❖', grade: 'R',
    lore: '숲의 정령이 잠든 작은 핵. 손에 쥐면 따뜻하다.', stats: { atkPct: 4, hpPct: 4 }, effects: [],
  },

  /* ── 폭풍의 인도자 ── */
  {
    slot: 0, set: 'set_storm', name: '번개의 창', glyph: '⚔', grade: 'SSR',
    lore: '던지면 돌아오지 않는다는 창. 대신 번개가 먼저 닿는다.',
    stats: { atkPct: 12, crit: 6, spdPct: 4 }, effects: [mkEffect('firstStrike', 15, '전투 시작 시 행동 게이지 +15')],
  },
  {
    slot: 1, set: 'set_storm', name: '폭풍의 방패', glyph: '⛨', grade: 'UR',
    lore: '폭풍을 맞고도 남은 방패. 모서리에서 바람이 분다.',
    stats: { defPct: 14, spdPct: 6, eva: 5, effRes: 6 },
    effects: [mkEffect('dmgReduce', 5, '받는 피해 -5%'), mkEffect('counter', 8, '피격 시 공격력 8% 반격')],
  },
  {
    slot: 2, set: 'set_storm', name: '구름의 방울', glyph: '❁', grade: 'LR',
    lore: '흔들면 구름이 몰려오는 방울. 그 아래에서는 아무도 다치지 않는다.',
    stats: { hpPct: 12, spdPct: 8, healBoost: 12, effRes: 8 },
    effects: [mkEffect('shieldStart', 12, '전투 시작 시 최대 체력 12% 보호막'), mkEffect('regen', 2, '라운드마다 최대 체력 2% 재생')],
  },
  {
    slot: 3, set: 'set_storm', name: '천둥의 장화', glyph: '≫', grade: 'N',
    lore: '걸을 때마다 작은 천둥이 나는 장화.', stats: { spdPct: 6 }, effects: [],
  },
  {
    slot: 4, set: 'set_storm', name: '폭풍의 서', glyph: '✦', grade: 'R',
    lore: '바람이 페이지를 넘기는 서. 읽는 동안 속도가 빨라진다.', stats: { atkPct: 5, spdPct: 4, effHit: 4 }, effects: [],
  },
  {
    slot: 5, set: 'set_storm', name: '뇌운의 눈', glyph: '❖', grade: 'SR',
    lore: '뇌운 한가운데 떨어진 눈. 보는 자의 시야가 트인다.',
    stats: { atkPct: 6, spdPct: 6, effHit: 6 }, effects: [mkEffect('statusHit', 6, '상태이상 적중 +6%'), mkEffect('resolveGain', 8, '결의 획득 +8%')],
  },

  /* ── 봉합자의 서약 ── */
  {
    slot: 0, set: 'set_seamstress', name: '봉합의 바늘', glyph: '⚔', grade: 'UR',
    lore: '끊어진 기억을 꿰매는 바늘. 찌르면 상처가 아니라 이름이 남는다.',
    stats: { atkPct: 15, crit: 6, critDmg: 10, effHit: 6 },
    effects: [mkEffect('ultimateBoost', 12, '궁극기 피해 +12%'), mkEffect('execute', 8, '적 체력 30% 이하 대상 피해 +8%')],
  },
  {
    slot: 1, set: 'set_seamstress', name: '기억의 방패', glyph: '⛨', grade: 'LR',
    lore: '지워진 이름들을 엮어 만든 방패. 잊히지 않는 한 부서지지 않는다.',
    stats: { defPct: 18, hpPct: 10, effRes: 12, eva: 5 },
    effects: [mkEffect('dmgReduce', 7, '받는 피해 -7%'), mkEffect('reviveOnce', 25, '전투당 1회, 사망 시 최대 체력 25%로 부활')],
  },
  {
    slot: 2, set: 'set_seamstress', name: '봉합사의 실패', glyph: '❁', grade: 'N',
    lore: '온갖 실이 꽂힌 실패. 실 하나하나가 누군가의 하루다.', stats: { hpPct: 6 }, effects: [],
  },
  {
    slot: 3, set: 'set_seamstress', name: '이음의 발걸음', glyph: '≫', grade: 'R',
    lore: '한 걸음이 다음 걸음과 이어지는 신발. 멈추면 끊긴다.', stats: { spdPct: 7, eva: 4 }, effects: [],
  },
  {
    slot: 4, set: 'set_seamstress', name: '직조의 서', glyph: '✦', grade: 'SR',
    lore: '실과 실을 잇는 법을 적은 서. 마력의 흐름을 꿰맨다.',
    stats: { atkPct: 7, effHit: 8, effRes: 6 }, effects: [mkEffect('statusHit', 6, '상태이상 적중 +6%'), mkEffect('cooldownCut', 1, '액티브 쿨타임 -1')],
  },
  {
    slot: 5, set: 'set_seamstress', name: '무명록의 문장', glyph: '❖', grade: 'SSR',
    lore: '이름을 잃은 자들의 기록을 새긴 문장. 곁에 있으면 잊히지 않는다.',
    stats: { atkPct: 8, defPct: 8, hpPct: 8, effRes: 6 },
    effects: [mkEffect('lifesteal', 6, '가한 피해의 6% 회복'), mkEffect('cleanse', 1, '라운드마다 아군 1인의 상태이상 1개 정화')],
  },
];

export const RELICS: RelicDef[] = SEEDS.map((seed, i) => ({
  id: `relic_${String(i + 1).padStart(2, '0')}`,
  name: seed.name,
  grade: seed.grade,
  slot: seed.slot,
  set: seed.set,
  glyph: seed.glyph,
  lore: seed.lore,
  stats: seed.stats,
  effects: seed.effects,
  craft: craftFor(seed.grade, seed.slot),
  bossOnly: seed.grade === 'UR' || seed.grade === 'LR' ? seed.set === 'set_guardian' && seed.slot === 4 : false,
}));

export const RELIC_BY_ID: Record<string, RelicDef> = Object.fromEntries(
  RELICS.map((r) => [r.id, r]),
);

export const GRADE_ORDER: Grade[] = ['N', 'R', 'SR', 'SSR', 'UR', 'LR'];

export const relicsBySlot = (slot: number): RelicDef[] => RELICS.filter((r) => r.slot === slot);
export const relicsByGrade = (grade: Grade): RelicDef[] => RELICS.filter((r) => r.grade === grade);

/** 보스 전용 유물 — 고대 숲 수호자의 핵으로 만드는 두 종. */
export const BOSS_RELICS = ['relic_05', 'relic_17'];
export const BOSS_RELIC_ID = 'relic_05'; // 광전사의 가면(LR) — 수호자의 핵 + 태초의 파편

/** 유물 드롭 등급 확률 (V6.2 제7장 초기 시뮬레이션 기준) */
export const RELIC_GRADE_RATES: { grade: Grade; pct: number }[] = [
  { grade: 'N', pct: 60 },
  { grade: 'R', pct: 26 },
  { grade: 'SR', pct: 10 },
  { grade: 'SSR', pct: 3.5 },
  { grade: 'UR', pct: 0.49 },
  { grade: 'LR', pct: 0.01 },
];

export function setBonusTotals(parts: string[]): { stats: RelicStats; effects: RelicEffect[]; active: string[] } {
  const stats: RelicStats = {};
  const effects: RelicEffect[] = [];
  const active: string[] = [];
  for (const set of RELIC_SETS) {
    const count = RELICS.filter((r) => r.set === set.id && parts.includes(r.id)).length;
    for (const bonus of set.bonuses) {
      if (count < bonus.pieces) continue;
      active.push(`${set.name} ${bonus.pieces}세트`);
      for (const [k, v] of Object.entries(bonus.stats ?? {})) {
        const key = k as keyof RelicStats;
        stats[key] = (stats[key] ?? 0) + (v as number);
      }
      for (const e of bonus.effects ?? []) effects.push(e);
    }
  }
  return { stats, effects, active };
}
