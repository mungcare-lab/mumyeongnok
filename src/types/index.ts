// 무명록 — 공용 타입 진입점
// V6.2(유물·재료·제작) 확장을 위해 저장 스키마에 예약 구조를 미리 둔다.
// 실제 유물 30종·재료 20종·몬스터 20종·기억의 공방 UI는 3단계에서 구현한다.
export * from '../engine/types';

/** 유물 장착 슬롯 수 (V6.2 예약: 6슬롯) */
export const RELIC_SLOT_COUNT = 6;

/** V6.2 유물 정의 — 3단계 구현 예정, 1·2단계에서는 타입만 예약 */
export interface RelicDef {
  id: string;
  name: string;
  grade: 'N' | 'R' | 'SR' | 'SSR' | 'UR' | 'LR';
  slot: number;
  effect: string;
}

/** V6.2 제작 재료 정의 — 3단계 구현 예정 */
export interface MaterialDef {
  id: string;
  name: string;
  tier: number;
  source: string;
}

/** V6.3 필드 지역 상태 — 3단계 구현 예정 (필드 1지역 · 사냥터 3곳) */
export interface FieldRegionState {
  regionId: string;
  explored: number;       // 탐험도 0~100
  lastEnteredAt: number | null;
  gatheringNodes: string[]; // 해금된 채집 노드 id
}

/** V6.2 도감(유물) 기록 항목 — 3단계 구현 예정 */
export interface RelicCodexEntry {
  relicId: string;
  firstObtainedAt: number;
  crafted: boolean;
}
