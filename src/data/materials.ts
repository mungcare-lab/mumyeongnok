// 무명록 V6.2 — 제작 재료 20종 (프로토타입)
// 등급 N 6 · R 4 · SR 4 · SSR 2 · UR 2 · LR 2 = 20종
// 재료마다 획득처(사냥터·몬스터·채집 노드)를 갖고, 기억의 공방에서 유물 제작에 쓰인다.
// 정식 출시 목표는 120종 이상이며, 프로토타입은 20종만 실제 드롭·채집에 연결한다.
import type { Grade } from './characters';

export type MaterialGrade = Grade;

export interface MaterialDef {
  id: string;
  name: string;
  grade: MaterialGrade;
  /** 등급 숫자(1~6) — 가공·제작 난이도 계산용 */
  tier: number;
  glyph: string;
  desc: string;
  /** 이 재료가 나오는 사냥터 id */
  hunts: string[];
  /** 이 재료를 드롭하는 몬스터 id */
  monsters: string[];
  /** 이 재료가 나오는 채집 노드 id */
  nodes: string[];
}

export const MATERIALS: MaterialDef[] = [
  {
    id: 'mat_iron', name: '철광석', grade: 'N', tier: 1, glyph: '▰',
    desc: '고대 숲 바닥에 드러난 붉은 철맥. 가장 기본이 되는 제작 재료다.',
    hunts: ['hunt_normal', 'hunt_danger'], monsters: ['m05', 'm09'], nodes: ['node_iron'],
  },
  {
    id: 'mat_wood', name: '목재', grade: 'N', tier: 1, glyph: '☰',
    desc: '이음의 나이테가 남은 단단한 목재. 유물의 손잡이와 틀에 쓰인다.',
    hunts: ['hunt_normal', 'hunt_danger'], monsters: ['m02', 'm07'], nodes: ['node_wood'],
  },
  {
    id: 'mat_leather', name: '가죽', grade: 'N', tier: 1, glyph: '◗',
    desc: '숲의 야수가 남긴 질긴 가죽. 신속 유물의 끈과 매듭에 쓰인다.',
    hunts: ['hunt_normal'], monsters: ['m02', 'm04'], nodes: [],
  },
  {
    id: 'mat_bone', name: '뼛조각', grade: 'N', tier: 1, glyph: '⩨',
    desc: '오래된 사냥의 흔적. 특수 유물의 각인 매체로 쓰인다.',
    hunts: ['hunt_normal', 'hunt_danger'], monsters: ['m01', 'm06'], nodes: [],
  },
  {
    id: 'mat_herb', name: '약초', grade: 'N', tier: 1, glyph: '❋',
    desc: '반딧불이 머문 약초. 생명 유물의 기억을 깨우는 향이 난다.',
    hunts: ['hunt_normal'], monsters: ['m03', 'm08'], nodes: ['node_herb'],
  },
  {
    id: 'mat_crystal', name: '일반 수정', grade: 'N', tier: 1, glyph: '◇',
    desc: '빛을 머금은 흔한 수정. 마력 유물의 초점이 된다.',
    hunts: ['hunt_normal'], monsters: ['m04', 'm08'], nodes: ['node_crystal'],
  },
  {
    id: 'mat_silver', name: '은광석', grade: 'R', tier: 2, glyph: '▱',
    desc: '달빛을 닮은 은빛 광석. 수호 유물의 테두리를 이룬다.',
    hunts: ['hunt_danger'], monsters: ['m09', 'm10'], nodes: ['node_iron'],
  },
  {
    id: 'mat_manastone', name: '마력석', grade: 'R', tier: 2, glyph: '✦',
    desc: '마력이 응결된 돌. 스킬의 잔향을 담아 둘 수 있다.',
    hunts: ['hunt_danger'], monsters: ['m10', 'm14'], nodes: ['node_crystal'],
  },
  {
    id: 'mat_spiritdust', name: '정령 가루', grade: 'R', tier: 2, glyph: '✧',
    desc: '정령이 흩어진 자리에 남는 반짝이는 가루.',
    hunts: ['hunt_danger'], monsters: ['m11', 'm12'], nodes: ['node_herb'],
  },
  {
    id: 'mat_rareherb', name: '희귀 약초', grade: 'R', tier: 2, glyph: '❊',
    desc: '백 년에 한 번 피는 숲의 약초. 회복의 기억을 담는다.',
    hunts: ['hunt_danger'], monsters: ['m12'], nodes: ['node_herb'],
  },
  {
    id: 'mat_elitecore', name: '정예 핵', grade: 'SR', tier: 3, glyph: '◈',
    desc: '정예 몬스터의 심장부에서 나온 핵. 유물의 힘을 크게 깨운다.',
    hunts: ['hunt_elite'], monsters: ['m15', 'm16', 'm17', 'm18'], nodes: [],
  },
  {
    id: 'mat_manacrystal', name: '마력 결정', grade: 'SR', tier: 3, glyph: '❖',
    desc: '고밀도 마력이 결정으로 굳은 것. 마력 유물의 핵심 재료다.',
    hunts: ['hunt_elite'], monsters: ['m16', 'm18'], nodes: ['node_crystal'],
  },
  {
    id: 'mat_dragonscale', name: '용의 비늘', grade: 'SR', tier: 3, glyph: '⬢',
    desc: '고룡의 잔재에서 벗겨진 비늘. 불꽃의 기억이 남아 있다.',
    hunts: ['hunt_elite'], monsters: ['m15'], nodes: [],
  },
  {
    id: 'mat_alloy', name: '고대 합금', grade: 'SR', tier: 3, glyph: '▦',
    desc: '잊힌 공법으로 단련된 합금. 유물의 틀이 무너지지 않게 한다.',
    hunts: ['hunt_elite'], monsters: ['m17', 'm18'], nodes: ['node_iron'],
  },
  {
    id: 'mat_ancientcrystal', name: '고대 결정', grade: 'SSR', tier: 4, glyph: '◉',
    desc: '고대 숲의 뿌리에 박혀 있던 결정. 오래된 이름이 새겨져 있다.',
    hunts: ['hunt_elite'], monsters: ['m17', 'm18', 'm19'], nodes: ['node_crystal'],
  },
  {
    id: 'mat_relicshard', name: '고대 유물 파편', grade: 'SSR', tier: 4, glyph: '⌘',
    desc: '부서진 유물의 한 조각. 다른 유물과 공명해 힘을 키운다.',
    hunts: ['hunt_elite'], monsters: ['m16', 'm19', 'm20'], nodes: ['node_ruin'],
  },
  {
    id: 'mat_holyore', name: '신성 광석', grade: 'UR', tier: 5, glyph: '✵',
    desc: '수호자의 심장 곁에서만 빛나는 광석. 신격 유물의 근간이다.',
    hunts: ['hunt_boss'], monsters: ['boss_arbor'], nodes: [],
  },
  {
    id: 'mat_guardiancore', name: '수호자의 핵', grade: 'UR', tier: 5, glyph: '❂',
    desc: '고대 숲 수호자의 핵. 보스 전용 재료로, 다른 경로로 얻을 수 없다.',
    hunts: ['hunt_boss'], monsters: ['boss_arbor'], nodes: [],
  },
  {
    id: 'mat_epochshard', name: '태초의 파편', grade: 'LR', tier: 6, glyph: '✺',
    desc: '태초의 기억이 부서져 내린 파편. 태초 유물 제작에만 쓰인다.',
    hunts: ['hunt_boss'], monsters: ['boss_arbor'], nodes: [],
  },
  {
    id: 'mat_originstone', name: '세계의 근원석', grade: 'LR', tier: 6, glyph: '❉',
    desc: '세계의 근원에서 떨어져 나온 돌. 숲의 수호자가 마지막까지 지켰다.',
    hunts: ['hunt_boss'], monsters: ['boss_arbor'], nodes: [],
  },
];

export const MATERIAL_BY_ID: Record<string, MaterialDef> = Object.fromEntries(
  MATERIALS.map((m) => [m.id, m]),
);

export const MATERIAL_SYMBOL: Record<Grade, string> = {
  N: '▰', R: '▱', SR: '◈', SSR: '◉', UR: '✵', LR: '✺',
};

export const materialTier = (id: string): number => MATERIAL_BY_ID[id]?.tier ?? 0;

export const materialsByGrade = (grade: Grade): MaterialDef[] =>
  MATERIALS.filter((m) => m.grade === grade);
