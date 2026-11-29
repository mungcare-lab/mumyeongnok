// 무명록 V6.0 — 저장 상태 타입 (제30장)
import type { Grade } from '../data/characters';

export interface CardStack {
  /** 실제 보유 수량(최초 1장 포함). 최초 획득 카드는 영구 보호된다. */
  count: number;
  /** 각성 성급 0~5 */
  stars: number;
  /** 최초 획득 시각 */
  firstAt: number;
}

export interface SummonRecord {
  id: string;
  at: number;
  charId: number;
  grade: Grade;
  isNew: boolean;
}

export interface FusionRecord {
  id: string;
  at: number;
  kind: 'promotion' | 'genesis';
  fromGrade: Grade;
  toGrade: Grade;
  success: boolean;
  guaranteed: boolean;
  materialIds: number[];
  returnedIds: number[];
  resultCharId: number | null;
}

export interface Settings {
  skipSummonAnim: boolean;
  quality: 'high' | 'low';
  sound: boolean;
  /** 연출 품질 — 파티클·마법진 밀도 조절 */
  effects?: 'high' | 'normal' | 'low';
  /** 화면 진동(모바일) */
  vibration?: boolean;
}

export interface SaveData {
  schema: number;
  seed: number;
  createdAt: number;
  updatedAt: number;
  account: {
    name: string;
    level: number;
    xp: number;
  };
  currencies: {
    gold: number;
    /** 소환 재화 — 기억의 파편 */
    shards: number;
    /** 무료 소환권 */
    tickets: number;
    /** 각성의 정수 (UR·LR 전용) */
    essence: number;
  };
  /** 캐릭터별 보유 수량 — 키는 캐릭터 id 문자열 */
  cards: Record<string, CardStack>;
  pity: {
    genesisFailStreak: number;
    genesisTotal: number;
  };
  collection: {
    registered: number[];
    claimed: string[];
  };
  logs: {
    summons: SummonRecord[];
    fusions: FusionRecord[];
  };
  counters: {
    summons: number;
    fusions: number;
    genesisAttempts: number;
    /** 유물 제작 횟수(3단계) */
    crafts?: number;
  };
  daily: {
    lastSupply: string | null;
    lastFreeSummon: string | null;
  };
  settings: Settings;

  /* ── V6.2(유물·재료·제작) 예약 구조 ──────────────────────────────
     1·2단계에서는 값을 만들지 않고 구조만 유지한다.
     3단계 '기억의 공방'에서 유물 30종·재료 20종·몬스터 20종을 채운다. */
  /** 유물 장착 6슬롯 (null = 비어 있음). 인덱스 = 슬롯 번호 */
  relicSlots: (string | null)[];
  /** 보유 유물 — 유물 id → 수량 */
  relicInventory: Record<string, number>;
  /** 보유 제작 재료 — 재료 id → 수량 */
  materialInventory: Record<string, number>;
  /** 유물 도감에 등록된 유물 id (최초 획득 기록) */
  relicCodex: string[];
  /** 캐릭터별 6슬롯 장착 (charId → [6]) — 3단계에서 실제 사용 */
  relicLoadouts: Record<string, (string | null)[]>;

  /* ── V6.3(필드 사냥·탐험·채집) 예약 구조 ────────────────────────
     3단계에서 필드 1지역·3사냥터를 붙일 때 사용한다.
     1·2단계에서는 빈 값으로만 유지한다. */
  fieldState: {
    /** 지역별 탐험도(0~100)와 최근 진입 시각 */
    regions: Record<string, { explored: number; lastEnteredAt: number | null }>;
    /** 채집 노드 id → 다음 채집 가능 시각(ms) */
    gatherCooldowns: Record<string, number>;
    /** 사냥터 id → 다음 출현 시각(ms) */
    spawnCooldowns: Record<string, number>;
  };

  /* ── 3단계(V6.1~V6.3) 실제 플레이 상태 ─────────────────────────── */
  /** 군단 편성 — 최대 5인(앞에서부터 전열 2·후열 3). 프로토타입 전투는 3대3 */
  party: number[];
  /** 전투 규모 — 3대3 프로토타입 / 5대5 확장 */
  battleSize: 3 | 5;
  /** 몬스터 도감 — 몬스터 id → 최초 조우·처치 수 */
  monsterCodex: Record<string, { firstAt: number; kills: number }>;
  /** 필드 진행 기록 */
  fieldProgress: {
    hunts: Record<string, number>;
    eliteKills: number;
    bossKills: number;
    bossBestRounds: number | null;
    lastBossAt: number | null;
    chestsOpened: number;
    gathers: Record<string, number>;
    exploredClaimed: string[];
    hiddenFound: boolean;
  };
  /** 전투 기록 */
  battleStats: { battles: number; wins: number; defeats: number };
}

export const SCHEMA_VERSION = 6;

export type ScreenId =
  | 'title'
  | 'lobby'
  | 'summon'
  | 'codex'
  | 'detail'
  | 'fusion'
  | 'genesis'
  | 'awakening'
  | 'collection'
  | 'settings'
  | 'field'
  | 'party'
  | 'workshop'
  | 'relics'
  | 'battle';
