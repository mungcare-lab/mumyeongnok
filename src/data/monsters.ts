// 무명록 V6.1/V6.3 — 몬스터 20종 + 필드 보스 1종 (프로토타입)
// 정식 목표는 300종(보스 35종 포함)이며, 프로토타입은 초록빛 고대 숲 전용 20종 + 보스 1종만 구현한다.
// 몬스터는 공통 전투 엔진(행동 게이지·쿨타임·결의·상태이상·상성)을 그대로 사용한다.
import type { Attribute, Grade } from './characters';
import type { StatusKind } from '../engine/status';

export type MonsterTier = 'normal' | 'danger' | 'elite' | 'rare' | 'boss';
export type MonsterSkillTarget = 'single' | 'front' | 'back' | 'lowest' | 'all' | 'self';

export interface MonsterSkill {
  name: string;
  coefPct: number;
  target: MonsterSkillTarget;
  hits?: number;
  cooldown?: number;
  /** 아군 전체 예고 후 다음 행동에서 발동하는 강공격 */
  telegraph?: boolean;
  healPct?: number;
  status?: { kind: StatusKind; chance: number; duration: number; stacks?: number }[];
  desc: string;
}

export interface MonsterDrop {
  material?: string;
  chance: number;
  min: number;
  max: number;
}

export interface MonsterDef {
  id: string;
  name: string;
  tier: MonsterTier;
  attribute: Attribute;
  race: string;
  level: number;
  glyph: string;
  desc: string;
  hp: number;
  atk: number;
  def: number;
  spd: number;
  crit: number;
  critDmg: number;
  eva: number;
  effRes: number;
  gold: [number, number];
  xp: number;
  /** 처치 시 유물이 떨어질 확률(0~1) */
  relicDropPct: number;
  skills: MonsterSkill[];
  drops: MonsterDrop[];
  /** 정예·희귀·보스는 상위 등급 유물 확률 보정 */
  gradeBoost?: number;
}

export const MONSTERS: MonsterDef[] = [
  /* ── 일반 (8종) ── */
  {
    id: 'm01', name: '이끼 슬라임', tier: 'normal', attribute: '물', race: '슬라임', level: 3, glyph: '◍',
    desc: '숲 바닥을 굴러다니는 이끼 덩어리. 맞으면 물기가 튄다.',
    hp: 627, atk: 66, def: 44, spd: 88, crit: 3, critDmg: 140, eva: 4, effRes: 6,
    gold: [28, 46], xp: 14, relicDropPct: 0.07,
    skills: [
      { name: '이끼 몸통박치기', coefPct: 105, target: 'single', desc: '전열 1인에게 공격력 105% 피해.' },
      { name: '미끈한 분비물', coefPct: 0, target: 'single', cooldown: 3, status: [{ kind: 'slow', chance: 45, duration: 2 }], desc: '전열 1인의 속도를 2턴간 낮춘다.' },
    ],
    drops: [{ material: 'mat_herb', chance: 0.55, min: 1, max: 3 }, { material: 'mat_bone', chance: 0.3, min: 1, max: 2 }],
  },
  {
    id: 'm02', name: '덩굴 늑대', tier: 'normal', attribute: '자연', race: '야수', level: 4, glyph: '⩘',
    desc: '등에 덩굴이 자란 늑대. 무리로 몰려와 목덜미를 노린다.',
    hp: 582, atk: 78, def: 40, spd: 104, crit: 8, critDmg: 150, eva: 8, effRes: 6,
    gold: [32, 52], xp: 16, relicDropPct: 0.07,
    skills: [
      { name: '목덜미 물기', coefPct: 115, target: 'lowest', desc: '체력이 가장 낮은 적에게 공격력 115% 피해.' },
      { name: '무리 울음', coefPct: 0, target: 'self', cooldown: 4, status: [], desc: '다음 행동까지 공격력이 오른다.' },
    ],
    drops: [{ material: 'mat_leather', chance: 0.6, min: 1, max: 3 }, { material: 'mat_wood', chance: 0.35, min: 1, max: 2 }],
  },
  {
    id: 'm03', name: '숲 도마뱀', tier: 'normal', attribute: '대지', race: '야수', level: 4, glyph: '⌇',
    desc: '돌조각 같은 비늘을 가진 도마뱀. 꼬리로 땅을 친다.',
    hp: 672, atk: 74, def: 52, spd: 92, crit: 5, critDmg: 145, eva: 5, effRes: 8,
    gold: [30, 48], xp: 15, relicDropPct: 0.06,
    skills: [
      { name: '돌꼬리 후려치기', coefPct: 110, target: 'front', desc: '전열 전체에 공격력 78% 피해.' },
      { name: '비늘 세우기', coefPct: 0, target: 'self', cooldown: 3, status: [], desc: '2턴간 방어력이 오른다.' },
    ],
    drops: [{ material: 'mat_herb', chance: 0.4, min: 1, max: 2 }, { material: 'mat_iron', chance: 0.35, min: 1, max: 2 }],
  },
  {
    id: 'm04', name: '반딧불 나방', tier: 'normal', attribute: '빛', race: '정령', level: 5, glyph: '✧',
    desc: '날개 끝에서 반딧불이 떨어진다. 빛이 닿으면 상처가 아문다.',
    hp: 526, atk: 70, def: 38, spd: 108, crit: 6, critDmg: 140, eva: 10, effRes: 10,
    gold: [34, 54], xp: 17, relicDropPct: 0.08,
    skills: [
      { name: '가루 뿌리기', coefPct: 100, target: 'all', desc: '적 전체에 공격력 62% 피해.' },
      { name: '빛의 인도', coefPct: 0, target: 'self', cooldown: 4, healPct: 12, desc: '자신의 체력을 12% 회복한다.' },
    ],
    drops: [{ material: 'mat_crystal', chance: 0.55, min: 1, max: 3 }, { material: 'mat_leather', chance: 0.3, min: 1, max: 2 }],
  },
  {
    id: 'm05', name: '그루터기 골렘', tier: 'normal', attribute: '대지', race: '골렘', level: 5, glyph: '▣',
    desc: '베인 나무 그루터기가 스스로 일어섰다. 느리지만 단단하다.',
    hp: 918, atk: 72, def: 68, spd: 72, crit: 2, critDmg: 140, eva: 2, effRes: 12,
    gold: [36, 58], xp: 19, relicDropPct: 0.07,
    skills: [
      { name: '그루터기 주먹', coefPct: 120, target: 'single', desc: '전열 1인에게 공격력 120% 피해.' },
      { name: '뿌리 고정', coefPct: 70, target: 'single', cooldown: 4, status: [{ kind: 'bind', chance: 40, duration: 1 }], desc: '전열 1인을 1턴간 묶는다.' },
    ],
    drops: [{ material: 'mat_iron', chance: 0.6, min: 1, max: 3 }, { material: 'mat_wood', chance: 0.45, min: 1, max: 3 }],
  },
  {
    id: 'm06', name: '가시 덩굴', tier: 'normal', attribute: '자연', race: '정령', level: 5, glyph: '⌘',
    desc: '지나가는 것을 붙잡는 가시덩굴. 뽑아도 다시 자란다.',
    hp: 717, atk: 69, def: 56, spd: 84, crit: 4, critDmg: 140, eva: 4, effRes: 14,
    gold: [30, 50], xp: 16, relicDropPct: 0.06,
    skills: [
      { name: '가시 채찍', coefPct: 100, target: 'front', status: [{ kind: 'bleed', chance: 40, duration: 2 }], desc: '전열 전체에 공격력 70% 피해와 출혈을 준다.' },
      { name: '가시덩굴 덮치기', coefPct: 90, target: 'single', cooldown: 3, status: [{ kind: 'bind', chance: 35, duration: 1 }], desc: '1인을 묶고 공격력 90% 피해.' },
    ],
    drops: [{ material: 'mat_wood', chance: 0.55, min: 1, max: 3 }, { material: 'mat_bone', chance: 0.25, min: 1, max: 2 }],
  },
  {
    id: 'm07', name: '숲 파수꾼 까마귀', tier: 'normal', attribute: '어둠', race: '야수', level: 6, glyph: '⌄',
    desc: '숲의 경계를 도는 까마귀. 낯선 자리를 기억한다.',
    hp: 560, atk: 82, def: 42, spd: 112, crit: 10, critDmg: 155, eva: 11, effRes: 8,
    gold: [38, 60], xp: 18, relicDropPct: 0.08,
    skills: [
      { name: '눈 쪼기', coefPct: 110, target: 'back', desc: '후열 1인에게 공격력 110% 피해.' },
      { name: '불길한 울음', coefPct: 0, target: 'all', cooldown: 4, status: [{ kind: 'defDown', chance: 40, duration: 2 }], desc: '적 전체의 방어를 2턴간 낮춘다.' },
    ],
    drops: [{ material: 'mat_leather', chance: 0.45, min: 1, max: 2 }, { material: 'mat_wood', chance: 0.3, min: 1, max: 2 }],
  },
  {
    id: 'm08', name: '어린 수호정령', tier: 'normal', attribute: '바람', race: '정령', level: 6, glyph: '❈',
    desc: '숲이 낳은 작은 정령. 바람을 모아 상처를 감싼다.',
    hp: 605, atk: 75, def: 50, spd: 106, crit: 5, critDmg: 145, eva: 9, effRes: 16,
    gold: [36, 56], xp: 18, relicDropPct: 0.09,
    skills: [
      { name: '산들바람', coefPct: 95, target: 'all', desc: '적 전체에 공격력 60% 피해.' },
      { name: '정령의 가호', coefPct: 0, target: 'self', cooldown: 3, healPct: 14, desc: '아군 1인의 체력을 14% 회복한다.' },
    ],
    drops: [{ material: 'mat_crystal', chance: 0.6, min: 1, max: 3 }, { material: 'mat_herb', chance: 0.4, min: 1, max: 2 }],
  },

  /* ── 위험 (6종) ── */
  {
    id: 'm09', name: '고대 나무정령', tier: 'danger', attribute: '자연', race: '정령', level: 8, glyph: '♣',
    desc: '천 년을 산 나무의 영혼. 뿌리로 땅을 뒤덮는다.',
    hp: 2348, atk: 132, def: 108, spd: 88, crit: 5, critDmg: 150, eva: 4, effRes: 18,
    gold: [92, 130], xp: 48, relicDropPct: 0.16,
    skills: [
      { name: '뿌리 휘두르기', coefPct: 115, target: 'front', desc: '전열 전체에 공격력 80% 피해.' },
      { name: '숲의 진노', coefPct: 140, target: 'all', cooldown: 2, desc: '적 전체에 공격력 90% 피해.' },
      { name: '이끼 갑옷', coefPct: 0, target: 'self', cooldown: 4, healPct: 10, desc: '체력을 회복하고 방어를 올린다.' },
    ],
    drops: [{ material: 'mat_iron', chance: 0.7, min: 2, max: 4 }, { material: 'mat_silver', chance: 0.4, min: 1, max: 2 }],
  },
  {
    id: 'm10', name: '늪 그림자', tier: 'danger', attribute: '어둠', race: '언데드', level: 8, glyph: '◐',
    desc: '숲의 습지에 가라앉은 기억이 형체를 얻었다.',
    hp: 2066, atk: 148, def: 96, spd: 112, crit: 12, critDmg: 165, eva: 12, effRes: 14,
    gold: [96, 136], xp: 50, relicDropPct: 0.17,
    skills: [
      { name: '그림자 손아귀', coefPct: 125, target: 'lowest', status: [{ kind: 'bleed', chance: 45, duration: 2 }], desc: '최저 체력 적에게 125% 피해와 출혈.' },
      { name: '기억 잠식', coefPct: 100, target: 'single', cooldown: 3, status: [{ kind: 'slow', chance: 55, duration: 2 }, { kind: 'defDown', chance: 55, duration: 2 }], desc: '1인의 속도와 방어를 낮춘다.' },
    ],
    drops: [{ material: 'mat_manastone', chance: 0.5, min: 1, max: 2 }, { material: 'mat_bone', chance: 0.5, min: 2, max: 4 }],
  },
  {
    id: 'm11', name: '뿌리 괴수', tier: 'danger', attribute: '대지', race: '야수', level: 9, glyph: '⩚',
    desc: '뿌리가 뒤엉켜 만든 괴수. 땅을 밀어 적을 쓰러뜨린다.',
    hp: 2818, atk: 140, def: 124, spd: 82, crit: 4, critDmg: 150, eva: 3, effRes: 20,
    gold: [100, 142], xp: 52, relicDropPct: 0.16,
    skills: [
      { name: '땅울림', coefPct: 140, target: 'all', status: [{ kind: 'slow', chance: 40, duration: 2 }], desc: '적 전체에 90% 피해와 둔화.' },
      { name: '뿌리 채찍', coefPct: 135, target: 'single', cooldown: 2, desc: '전열 1인에게 135% 피해.' },
    ],
    drops: [{ material: 'mat_wood', chance: 0.7, min: 2, max: 4 }, { material: 'mat_spiritdust', chance: 0.35, min: 1, max: 2 }],
  },
  {
    id: 'm12', name: '버섯 포자군', tier: 'danger', attribute: '자연', race: '정령', level: 9, glyph: '❀',
    desc: '포자를 뿌려 숨을 막는 버섯 무리. 하나를 베면 셋이 터진다.',
    hp: 1972, atk: 126, def: 92, spd: 100, crit: 6, critDmg: 150, eva: 8, effRes: 22,
    gold: [90, 126], xp: 46, relicDropPct: 0.18,
    skills: [
      { name: '포자 폭발', coefPct: 110, target: 'all', status: [{ kind: 'poison', chance: 60, duration: 3, stacks: 2 }], desc: '적 전체에 70% 피해와 중독 2중첩.' },
      { name: '가시 포자', coefPct: 95, target: 'single', cooldown: 2, status: [{ kind: 'burn', chance: 50, duration: 2 }], desc: '1인에게 화상을 입힌다.' },
    ],
    drops: [{ material: 'mat_rareherb', chance: 0.5, min: 1, max: 2 }, { material: 'mat_herb', chance: 0.6, min: 2, max: 4 }],
  },
  {
    id: 'm13', name: '폭풍 날개', tier: 'danger', attribute: '번개', race: '야수', level: 10, glyph: '≋',
    desc: '날갯짓마다 번개가 튀는 맹수. 내려찍으면 감전된다.',
    hp: 2161, atk: 158, def: 94, spd: 116, crit: 14, critDmg: 170, eva: 13, effRes: 14,
    gold: [104, 146], xp: 54, relicDropPct: 0.17,
    skills: [
      { name: '번개 내려찍기', coefPct: 150, target: 'single', status: [{ kind: 'shock', chance: 50, duration: 2 }], desc: '1인에게 150% 피해와 감전.' },
      { name: '날개 폭풍', coefPct: 105, target: 'all', cooldown: 3, desc: '적 전체에 68% 피해.' },
    ],
    drops: [{ material: 'mat_manastone', chance: 0.55, min: 1, max: 3 }, { material: 'mat_silver', chance: 0.35, min: 1, max: 2 }],
  },
  {
    id: 'm14', name: '이끼 곰', tier: 'danger', attribute: '물', race: '야수', level: 10, glyph: '◒',
    desc: '숲의 개울을 지키는 큰 곰. 이끼가 등에 수백 년을 새겼다.',
    hp: 3193, atk: 150, def: 130, spd: 78, crit: 6, critDmg: 155, eva: 3, effRes: 18,
    gold: [108, 150], xp: 56, relicDropPct: 0.15,
    skills: [
      { name: '곰의 포옹', coefPct: 160, target: 'single', cooldown: 2, status: [{ kind: 'stun', chance: 25, duration: 1 }], desc: '1인에게 160% 피해와 기절.' },
      { name: '몸통 박치기', coefPct: 120, target: 'front', desc: '전열 전체에 82% 피해.' },
    ],
    drops: [{ material: 'mat_leather', chance: 0.75, min: 2, max: 4 }, { material: 'mat_manastone', chance: 0.35, min: 1, max: 2 }],
  },

  /* ── 정예 (4종) ── */
  {
    id: 'm15', name: '고룡의 잔재', tier: 'elite', attribute: '불', race: '용족', level: 13, glyph: 'ϟ',
    desc: '죽은 고룡의 뼈에서 다시 타오른 불꽃. 영혼은 없지만 분노는 남았다.',
    hp: 4180, atk: 340, def: 214, spd: 108, crit: 16, critDmg: 185, eva: 7, effRes: 22,
    gold: [260, 340], xp: 130, relicDropPct: 0.42, gradeBoost: 2,
    skills: [
      { name: '용의 숨결', coefPct: 160, target: 'all', status: [{ kind: 'burn', chance: 55, duration: 3, stacks: 2 }], desc: '적 전체에 100% 피해와 화상을 입힌다.' },
      { name: '발톱 할퀴기', coefPct: 200, target: 'single', desc: '전열 1인에게 200% 피해.' },
      { name: '고룡의 포효', coefPct: 0, target: 'self', cooldown: 3, healPct: 8, desc: '체력을 회복하고 공격력이 오른다.' },
    ],
    drops: [{ material: 'mat_dragonscale', chance: 0.65, min: 1, max: 2 }, { material: 'mat_elitecore', chance: 0.55, min: 1, max: 2 }],
  },
  {
    id: 'm16', name: '수호 기사 석상', tier: 'elite', attribute: '빛', race: '골렘', level: 13, glyph: '♜',
    desc: '숲의 옛 성문을 지키던 석상. 주인이 사라져도 문을 지킨다.',
    hp: 4920, atk: 312, def: 246, spd: 92, crit: 8, critDmg: 160, eva: 3, effRes: 30,
    gold: [250, 330], xp: 128, relicDropPct: 0.40, gradeBoost: 2,
    skills: [
      { name: '성문의 일격', coefPct: 190, target: 'front', desc: '전열 전체에 120% 피해.' },
      { name: '석상의 방벽', coefPct: 0, target: 'self', cooldown: 3, healPct: 12, desc: '보호막을 두르고 방어를 올린다.' },
      { name: '심판의 빛', coefPct: 170, target: 'lowest', cooldown: 2, desc: '최저 체력 적에게 170% 피해.' },
    ],
    drops: [{ material: 'mat_elitecore', chance: 0.6, min: 1, max: 2 }, { material: 'mat_alloy', chance: 0.55, min: 1, max: 2 }],
  },
  {
    id: 'm17', name: '심연의 덩굴모', tier: 'elite', attribute: '어둠', race: '언데드', level: 14, glyph: '✢',
    desc: '숲 아래 심연으로 뻗은 뿌리가 뒤집힌 것. 닿으면 기억을 먹는다.',
    hp: 3930, atk: 360, def: 205, spd: 116, crit: 18, critDmg: 190, eva: 11, effRes: 24,
    gold: [270, 350], xp: 136, relicDropPct: 0.44, gradeBoost: 2,
    skills: [
      { name: '기억 삼키기', coefPct: 210, target: 'lowest', status: [{ kind: 'healBlock', chance: 50, duration: 2 }], desc: '최저 체력 적에게 210% 피해와 회복 봉인.' },
      { name: '심연의 채찍', coefPct: 145, target: 'all', cooldown: 2, status: [{ kind: 'curse', chance: 45, duration: 3 }], desc: '적 전체에 88% 피해와 저주.' },
      { name: '어둠의 되감기', coefPct: 0, target: 'self', cooldown: 4, healPct: 15, desc: '체력을 15% 회복한다.' },
    ],
    drops: [{ material: 'mat_manacrystal', chance: 0.6, min: 1, max: 2 }, { material: 'mat_ancientcrystal', chance: 0.22, min: 1, max: 1 }],
  },
  {
    id: 'm18', name: '고대 정령왕의 그림자', tier: 'elite', attribute: '공허', race: '정령', level: 15, glyph: '◈',
    desc: '정령왕이 남긴 그림자. 왕의 이름이 지워진 뒤에도 왕좌를 지킨다.',
    hp: 4430, atk: 352, def: 225, spd: 120, crit: 15, critDmg: 185, eva: 10, effRes: 28,
    gold: [280, 370], xp: 140, relicDropPct: 0.46, gradeBoost: 2,
    skills: [
      { name: '공허의 손', coefPct: 200, target: 'single', status: [{ kind: 'mark', chance: 55, duration: 3, stacks: 2 }], desc: '1인에게 200% 피해와 표식 2중첩.' },
      { name: '왕좌의 파동', coefPct: 140, target: 'all', cooldown: 3, desc: '적 전체에 86% 피해.' },
      { name: '정령의 잔향', coefPct: 0, target: 'all', cooldown: 4, status: [{ kind: 'silence', chance: 40, duration: 1 }], desc: '적 전체의 액티브를 1턴 봉인한다.' },
    ],
    drops: [{ material: 'mat_alloy', chance: 0.6, min: 1, max: 2 }, { material: 'mat_relicshard', chance: 0.25, min: 1, max: 1 }],
  },

  /* ── 희귀 (2종) ── */
  {
    id: 'm19', name: '황금 반딧불', tier: 'rare', attribute: '빛', race: '정령', level: 12, glyph: '✺',
    desc: '백 년에 한 번 나타나는 황금빛 반딧불. 만나는 것만으로 기록이 된다.',
    hp: 1500, atk: 150, def: 100, spd: 128, crit: 12, critDmg: 170, eva: 20, effRes: 30,
    gold: [400, 520], xp: 180, relicDropPct: 0.85, gradeBoost: 4,
    skills: [
      { name: '황금빛 섬광', coefPct: 130, target: 'all', status: [{ kind: 'mark', chance: 50, duration: 2 }], desc: '적 전체에 80% 피해와 표식.' },
      { name: '반딧불 흩날림', coefPct: 0, target: 'self', cooldown: 2, healPct: 10, desc: '체력을 회복한다.' },
    ],
    drops: [{ material: 'mat_ancientcrystal', chance: 0.7, min: 1, max: 2 }, { material: 'mat_relicshard', chance: 0.6, min: 1, max: 2 }],
  },
  {
    id: 'm20', name: '달빛 사슴', tier: 'rare', attribute: '자연', race: '신수', level: 12, glyph: '☾',
    desc: '달이 뜬 밤에만 숲을 걷는 사슴. 발자국에 이끼가 피어난다.',
    hp: 1800, atk: 138, def: 124, spd: 122, crit: 8, critDmg: 160, eva: 16, effRes: 34,
    gold: [380, 500], xp: 175, relicDropPct: 0.85, gradeBoost: 4,
    skills: [
      { name: '달빛 뿔', coefPct: 160, target: 'single', status: [{ kind: 'stun', chance: 30, duration: 1 }], desc: '1인에게 160% 피해와 기절.' },
      { name: '이끼의 축복', coefPct: 0, target: 'self', cooldown: 3, healPct: 18, desc: '아군 전체의 체력을 8% 회복한다.' },
    ],
    drops: [{ material: 'mat_rareherb', chance: 0.8, min: 1, max: 3 }, { material: 'mat_spiritdust', chance: 0.6, min: 1, max: 2 }],
  },

  /* ── 필드 보스 ── */
  {
    id: 'boss_arbor', name: '고대 숲의 수호자 · 아르보르', tier: 'boss', attribute: '대지', race: '수호자', level: 20, glyph: '♠',
    desc: '초록빛 고대 숲의 가장 오래된 뿌리. 이름을 잊은 자들을 대신 기억하며, 숲에 들어온 자의 이름을 묻는다.',
    hp: 10500, atk: 390, def: 214, spd: 112, crit: 10, critDmg: 175, eva: 5, effRes: 40,
    gold: [1200, 1600], xp: 520, relicDropPct: 1, gradeBoost: 8,
    skills: [
      { name: '뿌리 휘감기', coefPct: 130, target: 'front', desc: '전열 전체에 90% 피해.' },
      { name: '대지의 심판', coefPct: 275, target: 'all', telegraph: true, cooldown: 3, desc: '아군 전체 강타. 사용 전 1행동 예고된다.' },
      { name: '숲의 보호막', coefPct: 0, target: 'self', cooldown: 5, healPct: 6, desc: '보호막을 두르고 부하를 부른다.' },
      { name: '이름의 봉인', coefPct: 90, target: 'all', cooldown: 4, status: [{ kind: 'healBlock', chance: 65, duration: 2 }], desc: '아군 전체에 90% 피해와 회복 봉인을 건다.' },
      { name: '이름을 묻다', coefPct: 190, target: 'single', status: [{ kind: 'silence', chance: 60, duration: 1 }], desc: '1인에게 150% 피해와 액티브 봉인.' },
    ],
    drops: [
      { material: 'mat_guardiancore', chance: 1, min: 1, max: 2 },
      { material: 'mat_holyore', chance: 0.8, min: 1, max: 2 },
      { material: 'mat_epochshard', chance: 0.4, min: 1, max: 1 },
      { material: 'mat_originstone', chance: 0.25, min: 1, max: 1 },
    ],
  },
];

export const MONSTER_BY_ID: Record<string, MonsterDef> = Object.fromEntries(
  MONSTERS.map((m) => [m.id, m]),
);

export const FIELD_MONSTERS = MONSTERS.filter((m) => m.tier !== 'boss');
export const BOSS = MONSTERS.find((m) => m.tier === 'boss')!;

export const monstersByTier = (tier: MonsterTier): MonsterDef[] =>
  MONSTERS.filter((m) => m.tier === tier);

/** 보스가 부르는 부하 2종(일반 몬스터 재활용). */
export const BOSS_MINIONS = ['m05', 'm03'];
