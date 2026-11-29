// 무명록 V6.0 — 게임 엔진 (순수 함수)
// 제9장 소환 / 제10장 최초 카드 영구 보호 / 제11장 승급 합성 / 제12장 태초 전용 합성 / 제13장 각성 / 제20장 컬렉션
import { CHARACTERS, CHARACTER_BY_ID } from '../data/characters';
import type { Character, Grade } from '../data/characters';
import {
  AWAKEN_STEPS,
  COLLECTION_CAP,
  DAILY_SUPPLY,
  DEV_GRANT,
  ESSENCE_AWAKEN_COST,
  ESSENCE_GRADES,
  FUSION_RULE_BY,
  FUSION_RULES,
  GENESIS,
  GRADE_META,
  SUMMON_COST,
  type BonusKey,
} from '../data/config';
import { COLLECTION_BY_ID, COLLECTIONS, type Collection } from '../data/collections';
import type { Random } from './rng';
import { SCHEMA_VERSION, type CardStack, type FusionRecord, type SaveData, type SummonRecord } from './types';

export type EngineError =
  | 'NO_OWNED_CARD'
  | 'NOT_ENOUGH_CURRENCY'
  | 'NOT_ENOUGH_DUPES'
  | 'NOT_ENOUGH_ESSENCE'
  | 'BAD_GRADE'
  | 'BAD_PICKS'
  | 'ALREADY_MAX'
  | 'NOT_CONFIRMED'
  | 'ALREADY_CLAIMED'
  | 'NOT_COMPLETE'
  | 'ALREADY_SUPPLIED';

export interface Ok<T> {
  ok: true;
  state: SaveData;
  data: T;
}
export interface Fail {
  ok: false;
  error: EngineError;
  state: SaveData;
}
export type Result<T> = Ok<T> | Fail;

const fail = (state: SaveData, error: EngineError): Fail => ({ ok: false, error, state });
const clone = (s: SaveData): SaveData => JSON.parse(JSON.stringify(s)) as SaveData;
const uid = (rng: Random, prefix: string) => `${prefix}_${Date.now().toString(36)}_${rng.int(1e6).toString(36)}`;

export const XP_STEPS = [0, 40, 90, 160, 250, 360, 490, 640, 810, 1000];

export function createInitialState(now = Date.now(), seed = 20261129): SaveData {
  return {
    schema: SCHEMA_VERSION,
    seed,
    createdAt: now,
    updatedAt: now,
    account: { name: '기록자', level: 1, xp: 0 },
    currencies: { gold: 2000, shards: 3000, tickets: 10, essence: 0 },
    cards: {},
    pity: { genesisFailStreak: 0, genesisTotal: 0 },
    collection: { registered: [], claimed: [] },
    logs: { summons: [], fusions: [] },
    counters: { summons: 0, fusions: 0, genesisAttempts: 0, crafts: 0 },
    daily: { lastSupply: null, lastFreeSummon: null },
    settings: { skipSummonAnim: true, quality: 'high', sound: true, effects: 'high', vibration: true },
    // V6.2 예약 슬롯 — 3단계에서 사용, 1·2단계는 빈 상태 유지
    relicSlots: [null, null, null, null, null, null],
    relicInventory: {},
    materialInventory: {},
    relicCodex: [],
    relicLoadouts: {},
    fieldState: { regions: {}, gatherCooldowns: {}, spawnCooldowns: {} },
    party: [],
    battleSize: 3,
    monsterCodex: {},
    fieldProgress: {
      hunts: {}, eliteKills: 0, bossKills: 0, bossBestRounds: null, lastBossAt: null,
      chestsOpened: 0, gathers: {}, exploredClaimed: [], hiddenFound: false,
    },
    battleStats: { battles: 0, wins: 0, defeats: 0 },
  };
}

/* ─────────────────────────── 조회 ─────────────────────────── */

export const stackOf = (s: SaveData, charId: number): CardStack | undefined => s.cards[String(charId)];
export const ownedCount = (s: SaveData, charId: number): number => stackOf(s, charId)?.count ?? 0;
export const isOwned = (s: SaveData, charId: number): boolean => ownedCount(s, charId) > 0;

/** 제10장: 최초 획득 카드 1장은 영구 보호 — 합성·각성·컬렉션 재료로 쓸 수 없다. */
export const availableDupes = (s: SaveData, charId: number): number => Math.max(0, ownedCount(s, charId) - 1);

export function gradeDupes(s: SaveData, grade: Grade): { charId: number; dupes: number }[] {
  return CHARACTERS.filter((c) => c.grade === grade)
    .map((c) => ({ charId: c.id, dupes: availableDupes(s, c.id) }))
    .filter((x) => x.dupes > 0);
}

export const totalGradeDupes = (s: SaveData, grade: Grade): number =>
  gradeDupes(s, grade).reduce((a, b) => a + b.dupes, 0);

export const ownedDistinct = (s: SaveData): number => Object.values(s.cards).filter((c) => c.count > 0).length;

export const genesisGuaranteed = (s: SaveData): boolean => s.pity.genesisFailStreak >= GENESIS.pityThreshold;

export const genesisRemaining = (s: SaveData): number =>
  Math.max(0, GENESIS.pityThreshold - s.pity.genesisFailStreak);

/* ─────────────────────────── 내부 ─────────────────────────── */

function addXp(state: SaveData, amount: number) {
  state.account.xp += amount;
  let lv = 1;
  for (let i = 0; i < XP_STEPS.length; i++) if (state.account.xp >= XP_STEPS[i]) lv = i + 1;
  state.account.level = Math.min(10, lv);
}

function grant(state: SaveData, charId: number, now: number): { isNew: boolean } {
  const key = String(charId);
  const prev = state.cards[key];
  if (!prev) {
    state.cards[key] = { count: 1, stars: 0, firstAt: now };
    // 컬렉션 등록은 카드를 소모하지 않는다(제20장) — 획득 즉시 자동 등록
    if (!state.collection.registered.includes(charId)) state.collection.registered.push(charId);
    return { isNew: true };
  }
  prev.count += 1;
  return { isNew: false };
}

function consume(state: SaveData, charId: number, n: number) {
  const st = state.cards[String(charId)];
  if (!st) return;
  st.count = Math.max(1, st.count - n); // 최초 1장 영구 보호
}

function rollGrade(rng: Random): Grade {
  const pool = GRADE_META.filter((g) => g.summonable && g.ratePct > 0);
  const total = pool.reduce((a, b) => a + b.ratePct, 0);
  let r = rng.next() * total;
  for (const g of pool) {
    r -= g.ratePct;
    if (r <= 0) return g.grade;
  }
  return 'N';
}

function pickCharacter(grade: Grade, rng: Random): Character {
  const pool = CHARACTERS.filter((c) => c.grade === grade);
  return pool[rng.int(pool.length)];
}

/* ─────────────────────────── 소환 (제9장) ─────────────────────────── */

export interface SummonResult {
  charId: number;
  grade: Grade;
  isNew: boolean;
  stars: number;
}

export function summon(
  state: SaveData,
  count: 1 | 10,
  rng: Random,
  opts: { free?: boolean; now?: number } = {},
): Result<{ results: SummonResult[] }> {
  const now = opts.now ?? Date.now();
  const next = clone(state);
  const cost = count === 1 ? SUMMON_COST.single : SUMMON_COST.ten;

  if (opts.free) {
    const today = new Date(now).toISOString().slice(0, 10);
    if (next.daily.lastFreeSummon === today) return fail(state, 'ALREADY_SUPPLIED');
    if (count !== 1) return fail(state, 'BAD_PICKS');
    next.daily.lastFreeSummon = today;
  } else if (next.currencies.tickets >= cost.tickets) {
    next.currencies.tickets -= cost.tickets;
  } else if (next.currencies.shards >= cost.shards) {
    next.currencies.shards -= cost.shards;
  } else {
    return fail(state, 'NOT_ENOUGH_CURRENCY');
  }

  const results: SummonResult[] = [];
  for (let i = 0; i < count; i++) {
    const grade = rollGrade(rng);
    const ch = pickCharacter(grade, rng);
    const { isNew } = grant(next, ch.id, now);
    next.counters.summons += 1;
    const rec: SummonRecord = {
      id: uid(rng, 'sm'),
      at: now,
      charId: ch.id,
      grade: ch.grade,
      isNew,
    };
    next.logs.summons.unshift(rec);
    results.push({ charId: ch.id, grade: ch.grade, isNew, stars: next.cards[String(ch.id)].stars });
  }
  next.logs.summons = next.logs.summons.slice(0, 300);
  addXp(next, 4 * count);
  next.updatedAt = now;
  return { ok: true, state: next, data: { results } };
}

/* ─────────────────────── 승급 합성 (제11장) ─────────────────────── */

export interface Pick {
  charId: number;
  count: number;
}

export function validatePicks(s: SaveData, picks: Pick[], grade: Grade, need: number): boolean {
  if (picks.some((p) => p.count <= 0)) return false;
  const total = picks.reduce((a, b) => a + b.count, 0);
  if (total !== need) return false;
  const perChar = new Map<number, number>();
  for (const p of picks) perChar.set(p.charId, (perChar.get(p.charId) ?? 0) + p.count);
  for (const [charId, n] of perChar) {
    const ch = CHARACTER_BY_ID[charId];
    if (!ch || ch.grade !== grade) return false;
    if (n > availableDupes(s, charId)) return false;
  }
  return true;
}

/** 자동 재료 선택: 보호 카드를 제외한 중복 카드에서 수량이 많은 순으로 채운다. */
export function autoPick(s: SaveData, grade: Grade, need: number): Pick[] {
  const pool = gradeDupes(s, grade).sort((a, b) => b.dupes - a.dupes || a.charId - b.charId);
  const picks: Pick[] = [];
  let left = need;
  for (const p of pool) {
    if (left <= 0) break;
    const take = Math.min(left, p.dupes);
    picks.push({ charId: p.charId, count: take });
    left -= take;
  }
  return picks;
}

export function fuse(
  state: SaveData,
  fromGrade: Grade,
  picks: Pick[],
  rng: Random,
  now = Date.now(),
): Result<{ success: boolean; resultCharId: number | null; returned: number[]; destroyed: number[] }> {
  const rule = FUSION_RULE_BY[fromGrade];
  if (!rule) return fail(state, 'BAD_GRADE');
  if (!validatePicks(state, picks, fromGrade, rule.materials)) return fail(state, 'BAD_PICKS');

  const next = clone(state);
  const success = rng.next() * 100 < rule.successPct;
  const pool: number[] = [];
  for (const p of picks) for (let i = 0; i < p.count; i++) pool.push(p.charId);

  // 셔플 후 앞쪽 returned장은 반환, 나머지는 소멸
  for (let i = pool.length - 1; i > 0; i--) {
    const j = rng.int(i + 1);
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  const returned = success ? [] : pool.slice(0, rule.returned);
  const destroyed = success ? pool.slice() : pool.slice(rule.returned);

  for (const p of picks) consume(next, p.charId, p.count);

  let resultCharId: number | null = null;
  if (success) {
    const target = CHARACTERS.filter((c) => c.grade === rule.to);
    const got = target[rng.int(target.length)];
    grant(next, got.id, now);
    resultCharId = got.id;
  } else {
    for (const id of returned) grant(next, id, now);
  }

  const rec: FusionRecord = {
    id: uid(rng, 'fs'),
    at: now,
    kind: 'promotion',
    fromGrade,
    toGrade: rule.to,
    success,
    guaranteed: false,
    materialIds: picks.map((p) => p.charId),
    returnedIds: returned,
    resultCharId,
  };
  next.logs.fusions.unshift(rec);
  next.logs.fusions = next.logs.fusions.slice(0, 200);
  next.counters.fusions += 1;
  addXp(next, 10);
  next.updatedAt = now;
  return { ok: true, state: next, data: { success, resultCharId, returned, destroyed } };
}

/* ─────────────────── 태초 전용 합성 (제12장) ─────────────────── */

export interface GenesisResult {
  success: boolean;
  guaranteed: boolean;
  returned: number[];
  destroyed: number[];
  failStreak: number;
}

export function genesis(
  state: SaveData,
  picks: Pick[],
  rng: Random,
  confirmed: boolean,
  now = Date.now(),
): Result<GenesisResult> {
  if (!confirmed) return fail(state, 'NOT_CONFIRMED');
  if (!validatePicks(state, picks, GENESIS.materialGrade, GENESIS.materials)) {
    return fail(state, 'BAD_PICKS');
  }
  const next = clone(state);
  const guaranteed = genesisGuaranteed(next);
  const success = guaranteed || rng.next() * 100 < GENESIS.successPct;

  const pool: number[] = [];
  for (const p of picks) for (let i = 0; i < p.count; i++) pool.push(p.charId);
  for (let i = pool.length - 1; i > 0; i--) {
    const j = rng.int(i + 1);
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  const returned = success ? [] : pool.slice(0, GENESIS.returned);
  const destroyed = success ? pool.slice() : pool.slice(GENESIS.returned);

  for (const p of picks) consume(next, p.charId, p.count);

  if (success) {
    grant(next, GENESIS.targetId, now);
    next.pity.genesisFailStreak = 0;
  } else {
    for (const id of returned) grant(next, id, now);
    next.pity.genesisFailStreak = Math.min(GENESIS.pityThreshold, next.pity.genesisFailStreak + 1);
  }
  next.pity.genesisTotal += 1;
  next.counters.genesisAttempts += 1;

  const rec: FusionRecord = {
    id: uid(rng, 'gn'),
    at: now,
    kind: 'genesis',
    fromGrade: 'UR',
    toGrade: 'LR',
    success,
    guaranteed,
    materialIds: picks.map((p) => p.charId),
    returnedIds: returned,
    resultCharId: success ? GENESIS.targetId : null,
  };
  next.logs.fusions.unshift(rec);
  next.logs.fusions = next.logs.fusions.slice(0, 200);
  next.counters.fusions += 1;
  addXp(next, 40);
  next.updatedAt = now;
  return {
    ok: true,
    state: next,
    data: { success, guaranteed, returned, destroyed, failStreak: next.pity.genesisFailStreak },
  };
}

/* ───────────────────────── 각성 (제13장) ───────────────────────── */

export interface AwakenResult {
  success: boolean;
  stars: number;
  consumed: number;
  usedEssence: boolean;
}

export function awakeStep(s: SaveData, charId: number) {
  const ch = CHARACTER_BY_ID[charId];
  const stars = stackOf(s, charId)?.stars ?? 0;
  const step = AWAKEN_STEPS[Math.min(stars, 4)];
  const useEssence = ESSENCE_GRADES.includes(ch.grade);
  return {
    step,
    stars,
    maxed: stars >= 5,
    useEssence,
    needDupe: useEssence ? 0 : step.materials,
    needEssence: useEssence ? ESSENCE_AWAKEN_COST[Math.min(stars, 4)] : 0,
    successPct: step.successPct,
  };
}

export function awaken(
  state: SaveData,
  charId: number,
  rng: Random,
  now = Date.now(),
): Result<AwakenResult> {
  if (!isOwned(state, charId)) return fail(state, 'NO_OWNED_CARD');
  const info = awakeStep(state, charId);
  if (info.maxed) return fail(state, 'ALREADY_MAX');
  const next = clone(state);
  if (info.useEssence) {
    if (next.currencies.essence < info.needEssence) return fail(state, 'NOT_ENOUGH_ESSENCE');
  } else if (availableDupes(next, charId) < info.needDupe) {
    return fail(state, 'NOT_ENOUGH_DUPES');
  }

  const success = rng.next() * 100 < info.successPct;
  if (info.useEssence) {
    // 실패 시 정수 1개만 소멸, 나머지는 그대로 남는다.
    next.currencies.essence -= success ? info.needEssence : 1;
  } else {
    // 실패 시 재료 1장 소멸, 나머지 반환 = 1장만 차감
    consume(next, charId, success ? info.needDupe : 1);
  }
  const st = next.cards[String(charId)];
  if (success) st.stars = Math.min(5, st.stars + 1);
  next.updatedAt = now;
  addXp(next, 6);
  return {
    ok: true,
    state: next,
    data: { success, stars: st.stars, consumed: success ? (info.useEssence ? info.needEssence : info.needDupe) : 1, usedEssence: info.useEssence },
  };
}

/* ─────────────────────── 컬렉션 (제20장) ─────────────────────── */

export function collectionProgress(s: SaveData, col: Collection): number {
  if (col.kind === 'stars3') {
    return Object.values(s.cards).filter((c) => c.count > 0 && c.stars >= 3).length;
  }
  if (col.kind === 'star5') {
    return Object.values(s.cards).filter((c) => c.count > 0 && c.stars >= 5).length;
  }
  if (col.id.startsWith('all-')) {
    return ownedDistinct(s);
  }
  return col.memberIds.filter((id) => s.collection.registered.includes(id)).length;
}

export const isCollectionDone = (s: SaveData, col: Collection): boolean =>
  collectionProgress(s, col) >= col.threshold;

export const isCollectionClaimed = (s: SaveData, colId: string): boolean =>
  s.collection.claimed.includes(colId);

export interface BonusTotals {
  stats: Record<BonusKey, number>;
  goldRate: number;
  expRate: number;
  titles: string[];
  frames: string[];
}

export function bonusTotals(s: SaveData): BonusTotals {
  const raw: Record<BonusKey, number> = { atk: 0, def: 0, hp: 0, crit: 0, eff_res: 0, spd: 0, eva: 0 };
  const out: BonusTotals = { stats: raw, goldRate: 0, expRate: 0, titles: [], frames: [] };
  for (const id of s.collection.claimed) {
    const col = COLLECTION_BY_ID[id];
    if (!col) continue;
    for (const [k, v] of Object.entries(col.reward.bonus ?? {})) {
      raw[k as BonusKey] += v as number;
    }
    out.goldRate += col.reward.goldRate ?? 0;
    out.expRate += col.reward.expRate ?? 0;
    if (col.reward.title) out.titles.push(col.reward.title);
    if (col.reward.frame) out.frames.push(col.reward.frame);
  }
  // 누적 상한 (제20장)
  for (const k of Object.keys(raw) as BonusKey[]) {
    raw[k] = Math.min(COLLECTION_CAP[k], Math.round(raw[k] * 100) / 100);
  }
  return out;
}

export function claimCollection(state: SaveData, colId: string, now = Date.now()): Result<{ reward: Collection['reward'] }> {
  const col = COLLECTION_BY_ID[colId];
  if (!col) return fail(state, 'NOT_COMPLETE');
  if (state.collection.claimed.includes(colId)) return fail(state, 'ALREADY_CLAIMED');
  if (!isCollectionDone(state, col)) return fail(state, 'NOT_COMPLETE');
  const next = clone(state);
  next.collection.claimed.push(colId);
  next.currencies.gold += col.reward.gold ?? 0;
  next.currencies.tickets += col.reward.tickets ?? 0;
  next.currencies.essence += col.reward.essence ?? 0;
  next.updatedAt = now;
  addXp(next, 15);
  return { ok: true, state: next, data: { reward: col.reward } };
}

export function registerAll(state: SaveData): SaveData {
  const next = clone(state);
  for (const key of Object.keys(next.cards)) {
    const id = Number(key);
    if (next.cards[key].count > 0 && !next.collection.registered.includes(id)) {
      next.collection.registered.push(id);
    }
  }
  return next;
}

/* ───────────────────── 일일 보급·개발 모드 (제9·26장) ───────────────────── */

export function claimDailySupply(state: SaveData, now = Date.now()): Result<{ granted: typeof DAILY_SUPPLY }> {
  const today = new Date(now).toISOString().slice(0, 10);
  if (state.daily.lastSupply === today) return fail(state, 'ALREADY_SUPPLIED');
  const next = clone(state);
  next.daily.lastSupply = today;
  next.currencies.shards += DAILY_SUPPLY.shards;
  next.currencies.tickets += DAILY_SUPPLY.tickets;
  next.currencies.gold += DAILY_SUPPLY.gold;
  next.updatedAt = now;
  return { ok: true, state: next, data: { granted: DAILY_SUPPLY } };
}

export const dailyAvailable = (s: SaveData, now = Date.now()): boolean =>
  s.daily.lastSupply !== new Date(now).toISOString().slice(0, 10);

/** DEV/테스트 모드 전용 — 실제 서비스 경로에서는 호출 지점이 없다(제26장). */
export function devGrant(state: SaveData, now = Date.now()): SaveData {
  const next = clone(state);
  next.currencies.gold += DEV_GRANT.gold;
  next.currencies.shards += DEV_GRANT.shards;
  next.currencies.tickets += DEV_GRANT.tickets;
  next.currencies.essence += DEV_GRANT.essence;
  next.updatedAt = now;
  return next;
}

/** 개발 모드: 50종 전 카드를 5장씩 지급(합성·각성·편성 검증용). */
export function devGrantAllCards(state: SaveData, now = Date.now()): SaveData {
  const next = clone(state);
  for (const c of CHARACTERS) {
    for (let i = 0; i < 5; i++) grant(next, c.id, now);
  }
  next.updatedAt = now;
  return next;
}

/** 개발 모드: UR 중복 재료를 바로 채워 태초 합성을 검증할 수 있게 한다. */
export function devGrantMaterials(state: SaveData, urCopies = 8, now = Date.now()): SaveData {
  const next = clone(state);
  const urs = CHARACTERS.filter((c) => c.grade === 'UR');
  for (const c of urs) grant(next, c.id, now);
  for (let i = 0; i < urCopies; i++) grant(next, urs[i % urs.length].id, now);
  next.updatedAt = now;
  return next;
}

export function toggleSetting(state: SaveData, key: keyof SaveData['settings'], value: boolean | string): SaveData {
  const next = clone(state);
  // @ts-expect-error — 설정 값 타입은 키별로 좁혀지지만 저장 구조상 안전하다
  next.settings[key] = value;
  return next;
}

export { FUSION_RULES };
