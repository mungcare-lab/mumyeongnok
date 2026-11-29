// 무명록 V6.0 — 컬렉션 10종류 (제20장) + 보상·영구 효과 상한
import { CHARACTERS } from './characters';
import type { BonusKey } from './config';

export type CollectionCategory =
  | '등급별'
  | '속성별'
  | '종족별'
  | '직업별'
  | '지역별'
  | '세계관별'
  | '귀여운 생물'
  | '특정 조합'
  | '각성 단계별'
  | '전체 수집';

export interface CollectionReward {
  gold?: number;
  tickets?: number;
  essence?: number;
  bonus?: Partial<Record<BonusKey, number>>;
  goldRate?: number;
  expRate?: number;
  title?: string;
  frame?: string;
}

export interface Collection {
  id: string;
  category: CollectionCategory;
  title: string;
  desc: string;
  /** 카드 등록형: 등록해야 하는 캐릭터 */
  memberIds: number[];
  /** 각성/전체형: 달성 기준 */
  threshold: number;
  kind: 'cards' | 'stars3' | 'star5';
  reward: CollectionReward;
  rewardLabel: string;
}

const ids = (fn: (c: (typeof CHARACTERS)[number]) => boolean) => CHARACTERS.filter(fn).map((c) => c.id);

const RACE_GROUPS: Record<string, (r: string) => boolean> = {
  인간계: (r) => ['인간', '드워프', '엘프'].includes(r),
  수인: (r) => ['야수', '수인'].includes(r),
  정령: (r) => ['정령', '신수'].includes(r),
  용족: (r) => ['용족', '괴수'].includes(r),
  언데드: (r) => r === '언데드',
  마족: (r) => r === '마족',
  초월체: (r) => ['초월체', '천사'].includes(r),
  구조물: (r) => ['골렘', '고대 병기'].includes(r),
};

const JOB_GROUPS: Record<string, string[]> = {
  수호: ['수호', '전열·수호', '전열 수호'],
  근접: ['근접 딜러', '전열 딜러'],
  암살: ['암살자'],
  원거리: ['원거리 딜러', '제어', '마법사', '소환·제어'],
  지원: ['지원', '수집·지원', '수집·수호'],
};

const combo = (names: string[]) => CHARACTERS.filter((c) => names.includes(c.name)).map((c) => c.id);

const r = (reward: CollectionReward, label: string) => ({ reward, rewardLabel: label });

export const COLLECTIONS: Collection[] = [
  // 1) 등급별
  ...(['N', 'R', 'SR', 'SSR', 'UR', 'LR'] as const).map((g, i) =>
    ({
      id: `grade-${g}`,
      category: '등급별' as const,
      title: `${g} 전원 기록`,
      desc: `${g} 등급 캐릭터를 모두 무명록에 등록한다. (등록은 카드를 소모하지 않는다)`,
      memberIds: ids((c) => c.grade === g),
      threshold: ids((c) => c.grade === g).length,
      kind: 'cards' as const,
      ...r({ tickets: 2 + i, bonus: { atk: 0.3 } }, `무료 소환권 ${2 + i}장 · 공격력 +0.3%`),
    }) as Collection,
  ),

  // 2) 속성별 (9)
  ...(['불', '물', '자연', '번개', '빛', '어둠', '대지', '바람', '공허'] as const).map((a) =>
    ({
      id: `attr-${a}`,
      category: '속성별' as const,
      title: `${a}의 결`,
      desc: `${a} 속성 캐릭터를 전원 등록해 결을 잇는다.`,
      memberIds: ids((c) => c.attribute === a),
      threshold: ids((c) => c.attribute === a).length,
      kind: 'cards' as const,
      ...r({ gold: 3000, bonus: { eff_res: 0.4 } }, '골드 3,000 · 상태저항 +0.4%'),
    }) as Collection,
  ),

  // 3) 종족별 (8)
  ...Object.entries(RACE_GROUPS).map(([name, fn]) =>
    ({
      id: `race-${name}`,
      category: '종족별' as const,
      title: `${name}의 기억`,
      desc: `${name} 종족의 기억을 모두 복원한다.`,
      memberIds: ids((c) => fn(c.race)),
      threshold: ids((c) => fn(c.race)).length,
      kind: 'cards' as const,
      ...r({ essence: 20, bonus: { hp: 0.6 } }, '각성의 정수 20 · 최대 체력 +0.6%'),
    }) as Collection,
  ),

  // 4) 직업별 (5)
  ...Object.entries(JOB_GROUPS).map(([name, roles]) =>
    ({
      id: `job-${name}`,
      category: '직업별' as const,
      title: `${name}의 자리`,
      desc: `${name} 역할군 캐릭터를 모두 등록한다.`,
      memberIds: ids((c) => roles.includes(c.role)),
      threshold: ids((c) => roles.includes(c.role)).length,
      kind: 'cards' as const,
      ...r({ gold: 4000, bonus: { def: 0.4 } }, '골드 4,000 · 방어력 +0.4%'),
    }) as Collection,
  ),

  // 5) 지역별 (5)
  ...[...new Set(CHARACTERS.map((c) => c.region))].map((region) =>
    ({
      id: `region-${region}`,
      category: '지역별' as const,
      title: `${region}의 기록`,
      desc: `${region}에서 만난 존재를 기록한다.`,
      memberIds: ids((c) => c.region === region),
      threshold: ids((c) => c.region === region).length,
      kind: 'cards' as const,
      ...r({ tickets: 3, bonus: { spd: 0.4 } }, '무료 소환권 3장 · 행동 속도 +0.4%'),
    }) as Collection,
  ),

  // 6) 세계관별 (3)
  ...['봉합사', '균열추적자', '무명의 기록관'].map((f) =>
    ({
      id: `faction-${f}`,
      category: '세계관별' as const,
      title: `결사 · ${f}`,
      desc: `${f}의 손길이 닿은 존재를 기록한다.`,
      memberIds: ids((c) => c.faction === f),
      threshold: ids((c) => c.faction === f).length,
      kind: 'cards' as const,
      ...r({ title: `${f}의 증인`, bonus: { crit: 0.5 } }, `칭호 「${f}의 증인」 · 치명타 +0.5%`),
    }) as Collection,
  ),

  // 7) 귀여운 생물 (7 컬렉션형)
  {
    id: 'cute-7',
    category: '귀여운 생물',
    title: '작은 것들의 서재',
    desc: '컬렉션 특화형 7종을 모두 등록한다. 전투보다 소장 가치에 특화된 존재들이다.',
    memberIds: ids((c) => c.type === '컬렉션형'),
    threshold: 7,
    kind: 'cards',
    ...r({ tickets: 5, frame: '이끼 테두리', bonus: { hp: 1.0 } }, '무료 소환권 5장 · 전용 프레임 · 최대 체력 +1.0%'),
  },

  // 8) 특정 조합 (3)
  {
    id: 'combo-moon-sun',
    category: '특정 조합',
    title: '달과 태양',
    desc: '아테리아 · 솔라디스 · 펜라스 · 레비아스를 함께 등록한다.',
    memberIds: combo(['아테리아', '솔라디스', '펜라스', '레비아스']),
    threshold: 4,
    kind: 'cards',
    ...r({ essence: 30, bonus: { atk: 0.5 } }, '각성의 정수 30 · 공격력 +0.5%'),
  },
  {
    id: 'combo-deepsea',
    category: '특정 조합',
    title: '심해의 노래',
    desc: '레비아스 · 요르카인 · 루루 · 아르케온의 기억을 잇는다.',
    memberIds: combo(['레비아스', '요르카인', '루루', '아르케온']),
    threshold: 4,
    kind: 'cards',
    ...r({ gold: 8000, bonus: { eff_res: 0.5 } }, '골드 8,000 · 상태저항 +0.5%'),
  },
  {
    id: 'combo-first-letter',
    category: '특정 조합',
    title: '무명록의 첫 장',
    desc: '하르피온 · 몰리 · 몽글 · 코르비 — 가장 먼저 이름이 적힌 존재들.',
    memberIds: combo(['하르피온', '몰리', '몽글', '코르비']),
    threshold: 4,
    kind: 'cards',
    ...r({ tickets: 3, bonus: { def: 0.5 } }, '무료 소환권 3장 · 방어력 +0.5%'),
  },

  // 9) 각성 단계별 (2)
  {
    id: 'awaken-3star',
    category: '각성 단계별',
    title: '되찾은 힘 · 3성',
    desc: '3성 이상 각성한 캐릭터 5종을 보유한다.',
    memberIds: [],
    threshold: 5,
    kind: 'stars3',
    ...r({ essence: 40, bonus: { crit: 0.5 } }, '각성의 정수 40 · 치명타 +0.5%'),
  },
  {
    id: 'awaken-5star',
    category: '각성 단계별',
    title: '완전한 기억 · 5성',
    desc: '5성 각성 캐릭터 1종을 보유한다.',
    memberIds: [],
    threshold: 1,
    kind: 'star5',
    ...r({ title: '기억의 수호자', frame: '홀로그램 테두리', bonus: { atk: 1.0 } }, '칭호 「기억의 수호자」 · 공격력 +1.0%'),
  },

  // 10) 전체 카드 수집 (3)
  ...[10, 25, 50].map((n) =>
    ({
      id: `all-${n}`,
      category: '전체 수집' as const,
      title: `무명록 ${n}장`,
      desc: `서로 다른 캐릭터 ${n}종을 등록한다.`,
      memberIds: [],
      threshold: n,
      kind: 'cards' as const,
      ...r(
        { tickets: n >= 50 ? 20 : n / 5, bonus: n >= 50 ? { atk: 1.0, hp: 1.0 } : { hp: 0.5 } },
        n >= 50 ? '무료 소환권 20장 · 공격력 +1.0% · 최대 체력 +1.0%' : `무료 소환권 ${n / 5}장 · 최대 체력 +0.5%`,
      ),
    }) as Collection,
  ),
];

export const COLLECTION_CATEGORIES: CollectionCategory[] = [
  '등급별',
  '속성별',
  '종족별',
  '직업별',
  '지역별',
  '세계관별',
  '귀여운 생물',
  '특정 조합',
  '각성 단계별',
  '전체 수집',
];

export const COLLECTION_BY_ID = Object.fromEntries(COLLECTIONS.map((c) => [c.id, c]));
