// 무명록 V6.3 — 필드 1지역 · 사냥터 3곳 · 필드 보스 1종 (프로토타입)
// 정식 목표는 주요 지역 10개·사냥터 50개 이상이며, 프로토타입은 「초록빛 고대 숲」 1지역만 실제 플레이에 연결한다.
import type { Grade } from './characters';

export const REGION_ID = 'region_forest';

export interface RegionDef {
  id: string;
  name: string;
  subtitle: string;
  lore: string;
  recommendedLevel: number;
  recommendedPower: number;
  bg: string;
  /** 지역 배경음악 — 프로토타입은 무음(음악 미구현) */
  bgm: string;
}

export const REGION: RegionDef = {
  id: REGION_ID,
  name: '초록빛 고대 숲',
  subtitle: 'GREEN ANCIENT FOREST',
  lore: '이음의 뿌리가 가장 깊이 닿은 곳. 잊힌 이름이 나뭇잎에 새겨지고, 수호자 아르보르가 그 이름을 지킨다.',
  recommendedLevel: 3,
  recommendedPower: 3000,
  bg: 'forest',
  bgm: '—',
};

export interface EncounterGroup {
  id: string;
  label: string;
  weight: number;
  /** [몬스터 id, 수량] */
  members: [string, number][];
}

export type HuntTier = 'normal' | 'danger' | 'elite';

export interface HuntGround {
  id: string;
  name: string;
  tier: HuntTier;
  difficulty: '일반' | '위험' | '정예';
  desc: string;
  recommendedLevel: number;
  recommendedPower: number;
  /** 재출현 대기(초) — 재접속·화면 이동으로 초기화되지 않는다 */
  respawnSec: number;
  goldMul: number;
  xpMul: number;
  dropMul: number;
  /** 이 사냥터에서 희귀 몬스터가 섞여 나올 확률 */
  rareChance: number;
  groups: EncounterGroup[];
  gather: string[];
  chest: ChestGrade;
  tint: string;
}

export const HUNTS: HuntGround[] = [
  {
    id: 'hunt_normal', name: '이끼 낀 숲길', tier: 'normal', difficulty: '일반',
    desc: '숲의 가장자리. 이끼와 어린 야수들이 오가며, 처음 유물을 손에 넣기 좋은 곳이다.',
    recommendedLevel: 3, recommendedPower: 3000, respawnSec: 20,
    goldMul: 1, xpMul: 1, dropMul: 1, rareChance: 0.04,
    groups: [
      { id: 'g1', label: '이끼 슬라임 무리', weight: 30, members: [['m01', 2], ['m08', 1]] },
      { id: 'g2', label: '덩굴 늑대 무리', weight: 26, members: [['m02', 3]] },
      { id: 'g3', label: '도마뱀과 골렘', weight: 22, members: [['m03', 2], ['m05', 1]] },
      { id: 'g4', label: '반딧불 나방 떼', weight: 22, members: [['m04', 2], ['m06', 1]] },
    ],
    gather: ['node_herb', 'node_iron'], chest: 'N', tint: '#3f7a56',
  },
  {
    id: 'hunt_danger', name: '뿌리 깊은 습지', tier: 'danger', difficulty: '위험',
    desc: '숲의 물기가 고인 낮은 지대. 강화된 몬스터가 재출현하며, 희귀 재료의 기척이 난다.',
    recommendedLevel: 7, recommendedPower: 4800, respawnSec: 60,
    goldMul: 2.1, xpMul: 2.0, dropMul: 1.9, rareChance: 0.08,
    groups: [
      { id: 'g5', label: '고대 나무정령', weight: 28, members: [['m09', 1], ['m06', 2]] },
      { id: 'g6', label: '늪 그림자 무리', weight: 24, members: [['m10', 2], ['m11', 1]] },
      { id: 'g7', label: '버섯 포자군', weight: 24, members: [['m12', 2], ['m01', 1]] },
      { id: 'g8', label: '폭풍 날개와 이끼 곰', weight: 24, members: [['m13', 1], ['m14', 1], ['m11', 1]] },
    ],
    gather: ['node_herb', 'node_wood', 'node_crystal'], chest: 'R', tint: '#3b6b72',
  },
  {
    id: 'hunt_elite', name: '잊힌 제단', tier: 'elite', difficulty: '정예',
    desc: '숲의 옛 제단. 정예 몬스터가 자리를 지키고, 상위 등급 유물과 재료가 잠들어 있다.',
    recommendedLevel: 12, recommendedPower: 8000, respawnSec: 180,
    goldMul: 4.2, xpMul: 3.6, dropMul: 3.1, rareChance: 0.12,
    groups: [
      { id: 'g9', label: '고룡의 잔재', weight: 30, members: [['m15', 2], ['m03', 1]] },
      { id: 'g10', label: '수호 기사 석상', weight: 26, members: [['m16', 1], ['m05', 2]] },
      { id: 'g11', label: '심연의 덩굴모', weight: 24, members: [['m17', 1], ['m10', 2]] },
      { id: 'g12', label: '정령왕의 그림자', weight: 20, members: [['m18', 1], ['m08', 2]] },
    ],
    gather: ['node_crystal', 'node_ruin', 'node_iron'], chest: 'SR', tint: '#5a4a7a',
  },
];

export const HUNT_BY_ID: Record<string, HuntGround> = Object.fromEntries(HUNTS.map((h) => [h.id, h]));

export const BOSS_ZONE = {
  id: 'hunt_boss',
  name: '뿌리 심장부',
  desc: '숲 가장 깊은 곳. 수호자 아르보르가 뿌리로 몸을 감싸고 있다.',
  recommendedLevel: 15,
  recommendedPower: 10500,
  respawnSec: 600,
  /** 정예 사냥터에서 정예 몬스터 2회 처치 시 포효와 함께 출현한다. */
  unlockEliteKills: 2,
  tint: '#7a5a34',
};

export interface GatherNode {
  id: string;
  name: string;
  glyph: string;
  desc: string;
  hunt: string;
  cooldownSec: number;
  yields: { material: string; chance: number; min: number; max: number }[];
  /** 탐험도 발견 보너스 */
  exploration: number;
}

export const GATHER_NODES: GatherNode[] = [
  {
    id: 'node_herb', name: '반딧불 약초밭', glyph: '❋', hunt: 'hunt_normal', cooldownSec: 30, exploration: 2,
    desc: '반딧불이 앉았다 떠난 약초. 생명 유물의 기억이 깨어난다.',
    yields: [
      { material: 'mat_herb', chance: 1, min: 1, max: 3 },
      { material: 'mat_rareherb', chance: 0.18, min: 1, max: 1 },
      { material: 'mat_spiritdust', chance: 0.08, min: 1, max: 1 },
    ],
  },
  {
    id: 'node_iron', name: '붉은 철광맥', glyph: '▰', hunt: 'hunt_normal', cooldownSec: 40, exploration: 2,
    desc: '숲 바닥에서 드러난 광맥. 철광석과 은광석이 섞여 나온다.',
    yields: [
      { material: 'mat_iron', chance: 1, min: 1, max: 3 },
      { material: 'mat_silver', chance: 0.22, min: 1, max: 1 },
      { material: 'mat_alloy', chance: 0.05, min: 1, max: 1 },
    ],
  },
  {
    id: 'node_wood', name: '이음의 나무터', glyph: '☰', hunt: 'hunt_danger', cooldownSec: 60, exploration: 3,
    desc: '나이테에 이름이 새겨진 목재. 특수 유물의 틀이 된다.',
    yields: [
      { material: 'mat_wood', chance: 1, min: 2, max: 4 },
      { material: 'mat_leather', chance: 0.5, min: 1, max: 2 },
      { material: 'mat_bone', chance: 0.4, min: 1, max: 2 },
    ],
  },
  {
    id: 'node_crystal', name: '빛나는 수정굴', glyph: '◇', hunt: 'hunt_danger', cooldownSec: 90, exploration: 4,
    desc: '마력이 스며든 수정굴. 마력석과 마력 결정이 자란다.',
    yields: [
      { material: 'mat_crystal', chance: 1, min: 1, max: 3 },
      { material: 'mat_manastone', chance: 0.4, min: 1, max: 2 },
      { material: 'mat_manacrystal', chance: 0.12, min: 1, max: 1 },
    ],
  },
  {
    id: 'node_ruin', name: '제단의 유물 파편', glyph: '⌘', hunt: 'hunt_elite', cooldownSec: 120, exploration: 5,
    desc: '부서진 유물이 흙에 반쯤 묻혀 있다. 상위 유물의 재료가 된다.',
    yields: [
      { material: 'mat_relicshard', chance: 0.7, min: 1, max: 2 },
      { material: 'mat_ancientcrystal', chance: 0.3, min: 1, max: 1 },
    ],
  },
];

export const GATHER_BY_ID: Record<string, GatherNode> = Object.fromEntries(
  GATHER_NODES.map((n) => [n.id, n]),
);

export type ChestGrade = 'N' | 'R' | 'SR' | 'SSR';

export interface ChestDef {
  grade: ChestGrade;
  name: string;
  glyph: string;
  /** 유물이 나올 확률 */
  relicChance: number;
  gradeBoost: number;
  gold: [number, number];
  ticketChance: number;
  materials: { material: string; chance: number; min: number; max: number }[];
}

/** 보물상자는 열쇠·과금 없이 무료로 열린다(V6.3 제12장). */
export const CHESTS: ChestDef[] = [
  {
    grade: 'N', name: '일반 보물상자', glyph: '▤', relicChance: 0.35, gradeBoost: 0, gold: [120, 260], ticketChance: 0.1,
    materials: [{ material: 'mat_herb', chance: 1, min: 1, max: 2 }, { material: 'mat_iron', chance: 1, min: 1, max: 2 }],
  },
  {
    grade: 'R', name: '희귀 보물상자', glyph: '▥', relicChance: 0.55, gradeBoost: 1, gold: [320, 620], ticketChance: 0.2,
    materials: [{ material: 'mat_silver', chance: 1, min: 1, max: 2 }, { material: 'mat_manastone', chance: 0.6, min: 1, max: 2 }],
  },
  {
    grade: 'SR', name: '영웅 보물상자', glyph: '▦', relicChance: 0.75, gradeBoost: 2, gold: [800, 1400], ticketChance: 0.35,
    materials: [{ material: 'mat_elitecore', chance: 1, min: 1, max: 2 }, { material: 'mat_manacrystal', chance: 0.5, min: 1, max: 2 }],
  },
  {
    grade: 'SSR', name: '전설 보물상자', glyph: '▧', relicChance: 0.95, gradeBoost: 4, gold: [2200, 3600], ticketChance: 0.6,
    materials: [{ material: 'mat_ancientcrystal', chance: 1, min: 1, max: 2 }, { material: 'mat_relicshard', chance: 0.7, min: 1, max: 2 }],
  },
];

export const CHEST_BY_GRADE: Record<ChestGrade, ChestDef> = Object.fromEntries(
  CHESTS.map((c) => [c.grade, c]),
) as Record<ChestGrade, ChestDef>;

export interface ExplorationReward {
  pct: 25 | 50 | 75 | 100;
  gold: number;
  tickets: number;
  essence: number;
  materials: { material: string; qty: number }[];
  title?: string;
  desc: string;
}

export const EXPLORATION_REWARDS: ExplorationReward[] = [
  { pct: 25, gold: 3000, tickets: 3, essence: 0, materials: [{ material: 'mat_iron', qty: 5 }], desc: '골드 3,000 · 소환권 3 · 철광석 5' },
  { pct: 50, gold: 8000, tickets: 5, essence: 10, materials: [{ material: 'mat_manastone', qty: 3 }], desc: '골드 8,000 · 소환권 5 · 각성의 정수 10' },
  { pct: 75, gold: 18000, tickets: 8, essence: 25, materials: [{ material: 'mat_elitecore', qty: 2 }], desc: '골드 18,000 · 소환권 8 · 정예 핵 2' },
  { pct: 100, gold: 40000, tickets: 15, essence: 60, materials: [{ material: 'mat_ancientcrystal', qty: 2 }], title: '고대 숲의 이름', desc: '골드 40,000 · 소환권 15 · 칭호 「고대 숲의 이름」' },
];

/** 숨겨진 장소 — 탐험도 60 이상에서 발견된다. */
export const HIDDEN_SPOT = {
  id: 'hidden_altar',
  name: '이름 없는 제단',
  desc: '나무뿌리 사이로 숨은 작은 제단. 잊힌 이름이 새겨져 있다.',
  requiredExploration: 60,
  exploration: 10,
  reward: { gold: 5000, materials: [{ material: 'mat_relicshard', qty: 1 }] },
  lore: '「이름을 잊은 자여, 여기서 다시 적어라.」',
};

export const HUNT_ORDER: string[] = HUNTS.map((h) => h.id);

export const difficultyColor: Record<HuntTier, string> = {
  normal: '#7fbf94',
  danger: '#d9b96a',
  elite: '#c98fd6',
};

export const tierGrade: Record<HuntTier, Grade> = {
  normal: 'N',
  danger: 'R',
  elite: 'SR',
};
