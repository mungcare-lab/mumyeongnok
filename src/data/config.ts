// 무명록 V6.0 — 등급·확률·경제 설정 (제8·9·11·12·13·20·26장)
import type { Grade } from './characters';
import { CHARACTERS } from './characters';

export interface GradeMeta {
  grade: Grade;
  label: string;
  count: number;
  ratePct: number;      // 등급 전체 소환 확률(%)
  color: string;
  matte: string;        // 카드 프레임 재질 설명
  summonable: boolean;
}

/** 제8장: 등급·수량·확률. 합계 100%, LR은 소환 불가(0%). */
export const GRADE_META: GradeMeta[] = [
  { grade: 'N', label: '일반', count: 20, ratePct: 60, color: '#9c9c98', matte: '무광 회색 종이컷', summonable: true },
  { grade: 'R', label: '희귀', count: 12, ratePct: 26, color: '#4b86c6', matte: '파란 랜턴빛 2중선', summonable: true },
  { grade: 'SR', label: '영웅', count: 8, ratePct: 10, color: '#9a6bd6', matte: '보라 글로우 마법 문양', summonable: true },
  { grade: 'SSR', label: '전설', count: 5, ratePct: 3.5, color: '#d3a848', matte: '금빛 랜턴 금속 테두리', summonable: true },
  { grade: 'UR', label: '신격', count: 4, ratePct: 0.5, color: '#b3303c', matte: '진홍 글로우 이중 테두리', summonable: true },
  { grade: 'LR', label: '태초', count: 1, ratePct: 0, color: '#b9b3c9', matte: '무지개 홀로그램', summonable: false },
];

export const GRADE_META_BY: Record<Grade, GradeMeta> = Object.fromEntries(
  GRADE_META.map((g) => [g.grade, g]),
) as Record<Grade, GradeMeta>;

export const GRADE_ORDER: Grade[] = ['N', 'R', 'SR', 'SSR', 'UR', 'LR'];

/** 등급별 캐릭터 1종당 소환 확률(%) — 제8장 "개별 캐릭터별 실제 획득 확률 확인" */
export const perCharacterRate = (grade: Grade): number => {
  const meta = GRADE_META_BY[grade];
  return meta.count === 0 ? 0 : meta.ratePct / meta.count;
};

/** V6.0 제14장 스킬 수량 (검증·표시용) */
export const SKILL_COUNT: Record<Grade, number> = { N: 5, R: 5, SR: 6, SSR: 6, UR: 7, LR: 8 };

/** 제9장 소환 비용 (무료 재화만) */
export const SUMMON_COST = {
  single: { shards: 300, tickets: 1 },
  ten: { shards: 2700, tickets: 10 }, // 10% 할인
};

/** 무과금 하루 평균 10회 목표(제9·26장): 일일 보급 = 3,000 파편 + 소환권 5장 (≈10회분) */
export const DAILY_SUPPLY = { shards: 3000, tickets: 5, gold: 1200 };

/** 제11장 승급 합성 (N→R … SSR→UR) */
export interface FusionRule {
  from: Grade;
  to: Grade;
  materials: number;
  successPct: number;
  returned: number;  // 실패 시 무작위 반환 장수
  destroyed: number; // 실패 시 소멸 장수
}

export const FUSION_RULES: FusionRule[] = [
  { from: 'N', to: 'R', materials: 5, successPct: 90, returned: 3, destroyed: 2 },
  { from: 'R', to: 'SR', materials: 5, successPct: 70, returned: 3, destroyed: 2 },
  { from: 'SR', to: 'SSR', materials: 5, successPct: 30, returned: 3, destroyed: 2 },
  { from: 'SSR', to: 'UR', materials: 5, successPct: 5, returned: 3, destroyed: 2 },
];

export const FUSION_RULE_BY = Object.fromEntries(FUSION_RULES.map((r) => [r.from, r])) as Record<
  string,
  FusionRule
>;

/** 제12장 태초 전용 합성 */
export const GENESIS = {
  materialGrade: 'UR' as Grade,
  materials: 4,
  successPct: 10,
  returned: 2,
  destroyed: 2,
  pityThreshold: 15, // 15회 연속 실패 후 16번째 확정
  targetId: 50,
};

/** 제13장 각성 (N~SSR): 단계별 필요 중복 / 성공률 */
export const AWAKEN_STEPS = [
  { from: 0, to: 1, materials: 1, successPct: 100 },
  { from: 1, to: 2, materials: 1, successPct: 90 },
  { from: 2, to: 3, materials: 2, successPct: 80 },
  { from: 3, to: 4, materials: 2, successPct: 70 },
  { from: 4, to: 5, materials: 3, successPct: 60 },
];

/** UR·LR 전용 재화 각성(각성의 정수). 성공률은 동일 표를 쓰고 재화만 전용. */
export const ESSENCE_AWAKEN_COST = [5, 6, 8, 10, 14];
export const ESSENCE_GRADES: Grade[] = ['UR', 'LR'];

/** 각성 단계별 능력치 보정(1성 +8% … 5성 누적) */
export const AWAKEN_STAT_PCT = [0, 8, 16, 24, 32, 40];

/** 제20장 컬렉션 영구 능력치 누적 상한 (전투 시뮬레이션 확정값) */
export const COLLECTION_CAP = {
  atk: 5, def: 5, hp: 8, crit: 3, eff_res: 5, spd: 3, eva: 3,
} as const;

export type BonusKey = keyof typeof COLLECTION_CAP;

/** 개발/테스트 모드 전용 재화 충전 — 제26장: 실제 서비스 경로에서는 제거 */
export const DEV_GRANT = { gold: 500000, shards: 30000, tickets: 100, essence: 200 };

export const TOTAL_SUMMONABLE = CHARACTERS.filter((c) => c.grade !== 'LR');
