// 무명록 V6.2 — 유물 획득·제작·장착·비교 (기억의 공방)
import { GRADE_ORDER, RELIC_BY_ID, RELICS, RELIC_SLOTS, type RelicDef } from '../data/relics';
import { MATERIAL_BY_ID } from '../data/materials';
import type { Grade } from '../data/characters';
import { CHARACTER_BY_ID } from '../data/characters';
import type { Random } from './rng';
import type { SaveData } from './types';
import { loadoutOf, relicSummary } from './power';
export { loadoutOf, relicSummary };
import { combatProfile } from './power';
import { ownedCount } from './game';

export type RelicError =
  | 'NOT_ENOUGH_MATERIALS'
  | 'NOT_ENOUGH_GOLD'
  | 'NOT_OWNED_RELIC'
  | 'WRONG_SLOT'
  | 'NOT_OWNED_CHAR'
  | 'BAD_SLOT';

export interface RelicOk<T> { ok: true; state: SaveData; data: T }
export interface RelicFail { ok: false; error: RelicError; state: SaveData }
export type RelicResult<T> = RelicOk<T> | RelicFail;

const clone = (s: SaveData): SaveData => JSON.parse(JSON.stringify(s)) as SaveData;

/** 장착 미러(relicSlots)를 군단 대표(party[0]) 기준으로 유지한다. */
export function syncMirror(state: SaveData): SaveData {
  const next = clone(state);
  const leader = next.party?.[0] ?? Object.keys(next.relicLoadouts ?? {})[0];
  next.relicSlots = leader ? [...loadoutOf(next, Number(leader))] : [null, null, null, null, null, null];
  return next;
}

export function relicCount(state: SaveData, relicId: string): number {
  return state.relicInventory[relicId] ?? 0;
}

export function totalRelicCount(state: SaveData): number {
  return Object.values(state.relicInventory).reduce((a, b) => a + b, 0);
}

export function materialCount(state: SaveData, materialId: string): number {
  return state.materialInventory[materialId] ?? 0;
}

export function missingForCraft(state: SaveData, relic: RelicDef): { material: string; need: number; have: number }[] {
  const out: { material: string; need: number; have: number }[] = [];
  for (const cost of relic.craft.materials) {
    const have = materialCount(state, cost.material);
    if (have < cost.qty) out.push({ material: cost.material, need: cost.qty, have });
  }
  if (state.currencies.gold < relic.craft.gold) out.push({ material: 'gold', need: relic.craft.gold, have: state.currencies.gold });
  return out;
}

export function canCraft(state: SaveData, relic: RelicDef): boolean {
  return missingForCraft(state, relic).length === 0;
}

export function addRelic(state: SaveData, relicId: string, count = 1, now = Date.now()): SaveData {
  if (!RELIC_BY_ID[relicId]) return state;
  const next = clone(state);
  next.relicInventory[relicId] = (next.relicInventory[relicId] ?? 0) + count;
  if (!next.relicCodex.includes(relicId)) next.relicCodex.push(relicId);
  next.updatedAt = now;
  return next;
}

export function addMaterial(state: SaveData, materialId: string, count = 1): SaveData {
  if (!MATERIAL_BY_ID[materialId] || count <= 0) return state;
  const next = clone(state);
  next.materialInventory[materialId] = (next.materialInventory[materialId] ?? 0) + count;
  return next;
}

/** 유물 제작 — 확정 성공(V6.2 제11장). 재료·골드가 모자라면 아무것도 차감하지 않는다. */
export function craftRelic(state: SaveData, relicId: string, now = Date.now()): RelicResult<{ relic: RelicDef }> {
  const relic = RELIC_BY_ID[relicId];
  if (!relic) return { ok: false, error: 'NOT_OWNED_RELIC', state };
  const missing = missingForCraft(state, relic);
  if (missing.length) {
    const goldMiss = missing.find((m) => m.material === 'gold');
    return { ok: false, error: goldMiss ? 'NOT_ENOUGH_GOLD' : 'NOT_ENOUGH_MATERIALS', state };
  }
  const next = clone(state);
  for (const cost of relic.craft.materials) {
    next.materialInventory[cost.material] = (next.materialInventory[cost.material] ?? 0) - cost.qty;
    if (next.materialInventory[cost.material] <= 0) delete next.materialInventory[cost.material];
  }
  next.currencies.gold -= relic.craft.gold;
  next.relicInventory[relicId] = (next.relicInventory[relicId] ?? 0) + 1;
  if (!next.relicCodex.includes(relicId)) next.relicCodex.push(relicId);
  next.counters.crafts = (next.counters.crafts ?? 0) + 1;
  next.updatedAt = now;
  return { ok: true, state: syncMirror(next), data: { relic } };
}

/** 이 유물을 장착 중인 캐릭터 id (없으면 null) */
export function equippedOn(state: SaveData, relicId: string): number | null {
  for (const [charId, slots] of Object.entries(state.relicLoadouts ?? {})) {
    if (slots.includes(relicId)) return Number(charId);
  }
  return null;
}

/** 장착 가능한(다른 캐릭터가 쓰지 않는) 유물 수량 */
export function freeRelicCount(state: SaveData, relicId: string): number {
  const total = relicCount(state, relicId);
  const used = equippedOn(state, relicId) ? 1 : 0;
  return Math.max(0, total - used);
}

export function equipRelic(state: SaveData, charId: number, slot: number, relicId: string | null, now = Date.now()): RelicResult<{ slot: number }> {
  if (!CHARACTER_BY_ID[charId] || ownedCount(state, charId) <= 0) return { ok: false, error: 'NOT_OWNED_CHAR', state };
  if (slot < 0 || slot >= RELIC_SLOTS.length) return { ok: false, error: 'BAD_SLOT', state };
  const next = clone(state);
  const slots = loadoutOf(next, charId);
  if (relicId) {
    const relic = RELIC_BY_ID[relicId];
    if (!relic) return { ok: false, error: 'NOT_OWNED_RELIC', state };
    if (relic.slot !== slot) return { ok: false, error: 'WRONG_SLOT', state };
    if (relicCount(next, relicId) <= 0) return { ok: false, error: 'NOT_OWNED_RELIC', state };
    // 같은 유물을 다른 캐릭터가 쓰고 있으면 그쪽에서 해제(1개뿐일 때)
    const owner = equippedOn(next, relicId);
    if (owner !== null && owner !== charId && relicCount(next, relicId) <= 1) {
      const ownerSlots = loadoutOf(next, owner).map((id) => (id === relicId ? null : id));
      next.relicLoadouts[String(owner)] = ownerSlots;
    }
    slots[slot] = relicId;
  } else {
    slots[slot] = null;
  }
  next.relicLoadouts[String(charId)] = slots;
  next.updatedAt = now;
  return { ok: true, state: syncMirror(next), data: { slot } };
}

export function unequipAll(state: SaveData, charId: number, now = Date.now()): SaveData {
  const next = clone(state);
  next.relicLoadouts[String(charId)] = [null, null, null, null, null, null];
  next.updatedAt = now;
  return syncMirror(next);
}

/** 역할·능력치에 맞는 유물을 자동 장착(보유한 것만, 다른 캐릭터의 것을 빼앗지 않는다) */
export function autoEquip(state: SaveData, charId: number, now = Date.now()): SaveData {
  let next = clone(state);
  const ch = CHARACTER_BY_ID[charId];
  if (!ch) return state;
  const rolePref: Record<number, string[]> = {
    0: ['atkPct', 'crit', 'critDmg'],
    1: ['defPct', 'hpPct'],
    2: ['hpPct', 'healBoost'],
    3: ['spdPct', 'acc', 'eva'],
    4: ['atkPct', 'effHit', 'effRes'],
    5: ['atkPct', 'defPct', 'hpPct', 'spdPct'],
  };
  const slots = loadoutOf(next, charId);
  for (const slotDef of RELIC_SLOTS) {
    const slot = slotDef.index;
    const current = slots[slot] ? RELIC_BY_ID[slots[slot]!] : null;
    const candidates = RELICS.filter((r) => r.slot === slot && freeRelicCount(next, r.id) > 0 && equippedOn(next, r.id) === null);
    if (!candidates.length) continue;
    const score = (r: RelicDef) => {
      const gradeScore = GRADE_ORDER.indexOf(r.grade) * 10;
      const statScore = Object.keys(r.stats).filter((k) => (rolePref[slot] ?? []).includes(k)).length * 3;
      const effectScore = r.effects.length * 2;
      return gradeScore + statScore + effectScore;
    };
    candidates.sort((a, b) => score(b) - score(a));
    const best = candidates[0];
    if (current && score(current) >= score(best)) continue;
    slots[slot] = best.id;
  }
  next.relicLoadouts[String(charId)] = slots;
  next.updatedAt = now;
  next = syncMirror(next);
  return next;
}

/** 장착 전후 비교(공격력·방어·체력·전투력) */
export function compareEquip(state: SaveData, charId: number, slot: number, relicId: string | null) {
  const beforeProfile = combatProfile(state, charId);
  const probe: SaveData = { ...state, relicLoadouts: { ...state.relicLoadouts } };
  const nextSlots = loadoutOf(state, charId);
  nextSlots[slot] = relicId;
  probe.relicLoadouts[String(charId)] = nextSlots;
  const afterProfile = combatProfile(probe, charId);
  return {
    before: beforeProfile,
    after: afterProfile,
    delta: {
      power: afterProfile.power - beforeProfile.power,
      atk: afterProfile.stats.atk - beforeProfile.stats.atk,
      def: afterProfile.stats.def - beforeProfile.stats.def,
      hp: afterProfile.stats.hp - beforeProfile.stats.hp,
      spd: Math.round((afterProfile.stats.spd - beforeProfile.stats.spd) * 10) / 10,
    },
  };
}

/** 몬스터 드롭 등급 확률(V6.2 제7장) — boost가 높을수록 상위 등급이 늘어난다. */
export function rollRelicGrade(rng: Random, boost = 0): Grade {
  const weights: Record<Grade, number> = {
    N: 60,
    R: 26,
    SR: 10 + boost * 1.6,
    SSR: 3.5 + boost * 1.1,
    UR: 0.49 + boost * 0.12,
    LR: 0.01 + boost * 0.006,
  };
  const total = Object.values(weights).reduce((a, b) => a + b, 0);
  let r = rng.next() * total;
  for (const grade of GRADE_ORDER) {
    r -= weights[grade];
    if (r <= 0) return grade;
  }
  return 'N';
}

export function randomRelicOfGrade(rng: Random, grade: Grade): RelicDef {
  const pool = RELICS.filter((r) => r.grade === grade);
  return pool[rng.int(pool.length)] ?? RELICS[0];
}

/** 보스 전용 유물(UR·LR) — 보스 처치로만 확정 획득 */
export const BOSS_DROP_RELICS = RELICS.filter((r) => r.grade === 'UR' || r.grade === 'LR');

export function randomBossRelic(rng: Random, firstKill: boolean): RelicDef {
  if (firstKill) return BOSS_DROP_RELICS.find((r) => r.grade === 'UR') ?? BOSS_DROP_RELICS[0];
  return BOSS_DROP_RELICS[rng.int(BOSS_DROP_RELICS.length)];
}

/** 지금 재료로 제작 가능한 유물 목록 */
export function craftableRelics(state: SaveData): RelicDef[] {
  return RELICS.filter((r) => canCraft(state, r));
}

/** 슬롯별 장착 상태 요약(화면 표시용) */
export function loadoutSummary(state: SaveData, charId: number) {
  const slots = loadoutOf(state, charId);
  const relics = slots.map((id, slot) => ({ slot, relic: id ? RELIC_BY_ID[id] : null }));
  const summary = relicSummary(slots);
  return { slots: relics, ...summary, power: combatProfile(state, charId).power };
}

export { RELIC_SLOTS, RELIC_BY_ID, RELICS };
