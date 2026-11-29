// 무명록 V6.3 — 필드 사냥·탐험·채집·보물상자·필드 보스
// 공통 전투 엔진(combat.ts)을 그대로 사용하고, 이 파일은 필드 진행·드롭·탐험도·재출현만 담당한다.
import { CHARACTER_BY_ID, type Attribute } from '../data/characters';
import { BOSS, BOSS_MINIONS, MONSTER_BY_ID, monstersByTier, type MonsterDef, type MonsterTier } from '../data/monsters';
import {
  BOSS_ZONE, CHEST_BY_GRADE, CHESTS, EXPLORATION_REWARDS, GATHER_BY_ID, HIDDEN_SPOT, HUNT_BY_ID, HUNTS,
  REGION, REGION_ID, type ChestDef, type ChestGrade, type HuntGround,
} from '../data/field';
import { MATERIAL_BY_ID } from '../data/materials';
import { RELIC_BY_ID, RELICS } from '../data/relics';
import type { Grade } from '../data/characters';
import type { Random } from './rng';
import { ownedCount, XP_STEPS } from './game';
import { addRelic, randomBossRelic, randomRelicOfGrade, rollRelicGrade } from './relics';
import { partyPower } from './power';
import type { SaveData } from './types';

export type FieldError =
  | 'SPAWN_COOLDOWN' | 'NODE_COOLDOWN' | 'BOSS_LOCKED' | 'BOSS_COOLDOWN'
  | 'NO_PARTY' | 'NOT_ENOUGH_EXPLORATION' | 'ALREADY_CLAIMED' | 'UNKNOWN';

export interface FieldOk<T> { ok: true; state: SaveData; data: T }
export interface FieldFail { ok: false; error: FieldError; state: SaveData; message?: string }
export type FieldResult<T> = FieldOk<T> | FieldFail;

const clone = (s: SaveData): SaveData => JSON.parse(JSON.stringify(s)) as SaveData;

export const HUNT_ENCOUNTER_SIZE = 3;

export function regionState(state: SaveData) {
  const existing = state.fieldState.regions[REGION_ID];
  if (existing) return existing;
  return { explored: 0, lastEnteredAt: null as number | null };
}

export function explorationOf(state: SaveData): number {
  return Math.max(0, Math.min(100, regionState(state).explored));
}

function setExploration(next: SaveData, value: number, now: number) {
  const cur = next.fieldState.regions[REGION_ID] ?? { explored: 0, lastEnteredAt: null };
  next.fieldState.regions[REGION_ID] = { explored: Math.max(0, Math.min(100, Math.round(value))), lastEnteredAt: cur.lastEnteredAt ?? now };
}

export function addExploration(next: SaveData, amount: number, now: number) {
  setExploration(next, explorationOf(next) + amount, now);
}

export function spawnRemaining(state: SaveData, groundId: string, now = Date.now()): number {
  const until = state.fieldState.spawnCooldowns[groundId] ?? 0;
  return Math.max(0, Math.ceil((until - now) / 1000));
}

export function gatherRemaining(state: SaveData, nodeId: string, now = Date.now()): number {
  const until = state.fieldState.gatherCooldowns[nodeId] ?? 0;
  return Math.max(0, Math.ceil((until - now) / 1000));
}

export function bossRemaining(state: SaveData, now = Date.now()): number {
  const last = state.fieldProgress.lastBossAt;
  if (!last) return 0;
  return Math.max(0, Math.ceil((last + BOSS_ZONE.respawnSec * 1000 - now) / 1000));
}

export function bossUnlocked(state: SaveData): boolean {
  return (state.fieldProgress.eliteKills ?? 0) >= BOSS_ZONE.unlockEliteKills;
}

/** 사냥터 조우 구성 — 가중치 추첨 + 희귀 몬스터 확률 */
export function encounterFor(ground: HuntGround, rng: Random, forceRare = false): MonsterDef[] {
  const total = ground.groups.reduce((a, g) => a + g.weight, 0);
  let r = rng.next() * total;
  let chosen = ground.groups[ground.groups.length - 1];
  for (const g of ground.groups) {
    r -= g.weight;
    if (r <= 0) { chosen = g; break; }
  }
  const monsters: MonsterDef[] = [];
  for (const [id, count] of chosen.members) {
    const def = MONSTER_BY_ID[id];
    if (!def) continue;
    for (let i = 0; i < count; i++) monsters.push(def);
  }
  const rarePool = monstersByTier('rare');
  if ((forceRare || rng.next() < ground.rareChance) && monsters.length) {
    const rare = rarePool[rng.int(rarePool.length)];
    monsters[monsters.length - 1] = rare;
  }
  return monsters.slice(0, 5);
}

export interface Encounter {
  groundId: string;
  label: string;
  monsters: MonsterDef[];
  boss: boolean;
  rare: boolean;
}

export function rollEncounter(groundId: string, rng: Random): Encounter | null {
  const ground = HUNT_BY_ID[groundId];
  if (!ground) return null;
  const monsters = encounterFor(ground, rng);
  return {
    groundId,
    label: `${ground.name} · ${ground.difficulty}`,
    monsters,
    boss: false,
    rare: monsters.some((m) => m.tier === 'rare'),
  };
}

export function bossEncounter(): Encounter {
  return { groundId: BOSS_ZONE.id, label: `${BOSS_ZONE.name} · 필드 보스`, monsters: [BOSS], boss: true, rare: false };
}

/** 필드 진입 — 사냥터 재출현 쿨타임을 저장(재접속·화면 이동으로 초기화되지 않는다) */
export function enterHunt(state: SaveData, groundId: string, now = Date.now()): FieldResult<{ until: number }> {
  const ground = HUNT_BY_ID[groundId];
  if (!ground) return { ok: false, error: 'UNKNOWN', state };
  if ((state.party ?? []).length === 0) return { ok: false, error: 'NO_PARTY', state };
  const remain = spawnRemaining(state, groundId, now);
  if (remain > 0) return { ok: false, error: 'SPAWN_COOLDOWN', state, message: `${remain}초 후 재출현` };
  const next = clone(state);
  next.fieldState.spawnCooldowns[groundId] = now + ground.respawnSec * 1000;
  const region = next.fieldState.regions[REGION_ID] ?? { explored: 0, lastEnteredAt: null };
  next.fieldState.regions[REGION_ID] = { explored: region.explored, lastEnteredAt: now };
  next.updatedAt = now;
  return { ok: true, state: next, data: { until: next.fieldState.spawnCooldowns[groundId] } };
}

export function enterBoss(state: SaveData, now = Date.now()): FieldResult<{ until: number }> {
  if (!bossUnlocked(state)) return { ok: false, error: 'BOSS_LOCKED', state, message: '정예 몬스터 2회 처치 후 출현' };
  const remain = bossRemaining(state, now);
  if (remain > 0) return { ok: false, error: 'BOSS_COOLDOWN', state, message: `${remain}초 후 출현` };
  if ((state.party ?? []).length === 0) return { ok: false, error: 'NO_PARTY', state };
  const next = clone(state);
  next.fieldProgress.lastBossAt = now;
  next.updatedAt = now;
  return { ok: true, state: next, data: { until: now + BOSS_ZONE.respawnSec * 1000 } };
}

/* ───────────────────────── 보상 ───────────────────────── */

export interface RewardBundle {
  gold: number;
  xp: number;
  materials: Record<string, number>;
  relics: string[];
  chest?: { grade: ChestGrade; gold: number; materials: Record<string, number>; relics: string[] };
  levelUps: number;
  codexNew: string[];
  exploration: number;
  hidden?: boolean;
  bossDefeated?: boolean;
}

const emptyBundle = (): RewardBundle => ({ gold: 0, xp: 0, materials: {}, relics: [], levelUps: 0, codexNew: [], exploration: 0 });

function addMat(bundle: RewardBundle, id: string, qty: number) {
  if (!MATERIAL_BY_ID[id] || qty <= 0) return;
  bundle.materials[id] = (bundle.materials[id] ?? 0) + qty;
}

function addXpAccount(next: SaveData, amount: number): number {
  next.account.xp += amount;
  let lv = 1;
  for (let i = 0; i < XP_STEPS.length; i++) if (next.account.xp >= XP_STEPS[i]) lv = i + 1;
  const before = next.account.level;
  next.account.level = Math.min(10, lv);
  return Math.max(0, next.account.level - before);
}

function openChestInto(next: SaveData, chest: ChestDef, bundle: RewardBundle, rng: Random, now: number) {
  const gold = chest.gold[0] + rng.int(chest.gold[1] - chest.gold[0] + 1);
  const chestMats: Record<string, number> = {};
  for (const m of chest.materials) {
    if (rng.next() < m.chance) chestMats[m.material] = (chestMats[m.material] ?? 0) + m.min + rng.int(m.max - m.min + 1);
  }
  const chestRelics: string[] = [];
  if (rng.next() < chest.relicChance) {
    const grade = rollRelicGrade(rng, chest.gradeBoost);
    chestRelics.push(randomRelicOfGrade(rng, grade).id);
  }
  if (rng.next() < chest.ticketChance) next.currencies.tickets += 1;
  bundle.gold += gold;
  for (const [id, q] of Object.entries(chestMats)) addMat(bundle, id, q);
  bundle.relics.push(...chestRelics);
  bundle.chest = { grade: chest.grade, gold, materials: chestMats, relics: chestRelics };
  next.fieldProgress.chestsOpened = (next.fieldProgress.chestsOpened ?? 0) + 1;
  addExploration(next, 1, now);
  bundle.exploration += 1;
}

export interface HuntOutcomeInput {
  groundId: string;
  monsters: MonsterDef[];
  victory: boolean;
  rounds: number;
  boss: boolean;
  rng: Random;
  now?: number;
}

/** 전투 결과를 필드 진행·보상·도감·탐험도에 반영한다. 패배 시 보상 없음(재출현 쿨타임만 소모). */
export function applyHuntResult(state: SaveData, input: HuntOutcomeInput): FieldResult<{ rewards: RewardBundle; state: SaveData }> {
  const now = input.now ?? Date.now();
  const next = clone(state);
  const bundle = emptyBundle();
  next.battleStats.battles += 1;

  // 몬스터 도감 — 패배해도 조우는 기록한다
  for (const mon of input.monsters) {
    const entry = next.monsterCodex[mon.id];
    if (!entry) {
      next.monsterCodex[mon.id] = { firstAt: now, kills: 0 };
      bundle.codexNew.push(mon.id);
      addExploration(next, 2, now);
      bundle.exploration += 2;
    }
  }

  if (!input.victory) {
    next.battleStats.defeats += 1;
    next.updatedAt = now;
    return { ok: true, state: next, data: { rewards: bundle, state: next } };
  }
  next.battleStats.wins += 1;

  const ground = input.boss ? null : HUNT_BY_ID[input.groundId];
  const goldMul = input.boss ? 1 : ground?.goldMul ?? 1;
  const xpMul = input.boss ? 1 : ground?.xpMul ?? 1;
  const dropMul = input.boss ? 1 : ground?.dropMul ?? 1;

  let xp = 0;
  for (const mon of input.monsters) {
    const entry = next.monsterCodex[mon.id] ?? { firstAt: now, kills: 0 };
    entry.kills += 1;
    next.monsterCodex[mon.id] = entry;
    xp += mon.xp;
    const gold = mon.gold[0] + input.rng.int(mon.gold[1] - mon.gold[0] + 1);
    bundle.gold += Math.round(gold * goldMul);
    // 제작 재료
    for (const drop of mon.drops) {
      const chance = Math.min(0.95, drop.chance * dropMul);
      if (input.rng.next() < chance) {
        const qty = drop.min + input.rng.int(drop.max - drop.min + 1);
        addMat(bundle, drop.material!, Math.max(1, Math.round(qty * Math.sqrt(dropMul))));
      }
    }
    // 유물 드롭 — 몬스터별 확률과 등급 추첨을 분리(V6.2 제7장)
    const relicChance = Math.min(1, mon.relicDropPct * dropMul);
    if (input.rng.next() < relicChance) {
      const grade = rollRelicGrade(input.rng, mon.gradeBoost ?? 0);
      bundle.relics.push(randomRelicOfGrade(input.rng, grade).id);
    }
    if (mon.tier === 'elite') next.fieldProgress.eliteKills = (next.fieldProgress.eliteKills ?? 0) + 1;
  }
  bundle.xp = Math.round(xp * xpMul);
  bundle.levelUps = addXpAccount(next, bundle.xp);
  next.currencies.gold += bundle.gold;

  // 기본 재료 보장 — 사냥터마다 1~3개(희귀 몬스터가 섞여도 초반 재료가 끊기지 않게)
  if (!input.boss) {
    const baseMats: Record<string, string[]> = {
      hunt_normal: ['mat_iron', 'mat_wood', 'mat_leather', 'mat_herb'],
      hunt_danger: ['mat_iron', 'mat_silver', 'mat_manastone', 'mat_herb'],
      hunt_elite: ['mat_elitecore', 'mat_manacrystal', 'mat_alloy'],
    };
    const pool = baseMats[input.groundId] ?? ['mat_iron'];
    const got = 1 + input.rng.int(3);
    for (let i = 0; i < got; i++) addMat(bundle, pool[input.rng.int(pool.length)], 1 + input.rng.int(2));
    if (Object.keys(bundle.materials).length === 0) addMat(bundle, 'mat_iron', 1);
  }

  // 사냥터 기록·탐험도
  next.fieldProgress.hunts[input.groundId] = (next.fieldProgress.hunts[input.groundId] ?? 0) + 1;
  addExploration(next, 1, now);
  bundle.exploration += 1;

  // 보물상자 발견(무료 개봉)
  if (!input.boss) {
    const groundDef = HUNT_BY_ID[input.groundId];
    const chestChance = groundDef?.tier === 'elite' ? 0.5 : groundDef?.tier === 'danger' ? 0.3 : 0.18;
    if (input.rng.next() < chestChance) {
      const grade: ChestGrade = groundDef?.chest ?? 'N';
      openChestInto(next, CHEST_BY_GRADE[grade], bundle, input.rng, now);
    }
  }

  // 필드 보스
  if (input.boss) {
    next.fieldProgress.bossKills = (next.fieldProgress.bossKills ?? 0) + 1;
    next.fieldProgress.bossBestRounds = next.fieldProgress.bossBestRounds === null
      ? input.rounds : Math.min(next.fieldProgress.bossBestRounds, input.rounds);
    const firstKill = next.fieldProgress.bossKills === 1;
    const relic = randomBossRelic(input.rng, firstKill);
    bundle.relics.push(relic.id);
    // 보스 전용 재료
    for (const drop of BOSS.drops) {
      const qty = drop.min + input.rng.int(drop.max - drop.min + 1);
      if (input.rng.next() < drop.chance) addMat(bundle, drop.material!, qty);
    }
    addMat(bundle, 'mat_guardiancore', 1 + input.rng.int(2));
    bundle.bossDefeated = true;
    addExploration(next, 8, now);
    bundle.exploration += 8;
  }

  // 유물·재료 실제 지급
  for (const relicId of bundle.relics) {
    if (!RELIC_BY_ID[relicId]) continue;
    next.relicInventory[relicId] = (next.relicInventory[relicId] ?? 0) + 1;
    if (!next.relicCodex.includes(relicId)) next.relicCodex.push(relicId);
  }
  for (const [id, qty] of Object.entries(bundle.materials)) {
    next.materialInventory[id] = (next.materialInventory[id] ?? 0) + qty;
  }

  // 숨겨진 장소 — 탐험도 60 이상에서 1회 발견
  if (!next.fieldProgress.hiddenFound && explorationOf(next) >= HIDDEN_SPOT.requiredExploration) {
    next.fieldProgress.hiddenFound = true;
    bundle.hidden = true;
    addExploration(next, HIDDEN_SPOT.exploration, now);
    bundle.gold += HIDDEN_SPOT.reward.gold;
    next.currencies.gold += HIDDEN_SPOT.reward.gold;
    for (const m of HIDDEN_SPOT.reward.materials) {
      next.materialInventory[m.material] = (next.materialInventory[m.material] ?? 0) + m.qty;
      bundle.materials[m.material] = (bundle.materials[m.material] ?? 0) + m.qty;
    }
  }

  // 유물이 하나도 없으면 첫 승리 보상으로 N 유물 1개 지급(무과금 초반 획득)
  if (Object.keys(next.relicInventory).length === 0 && bundle.relics.length === 0) {
    const starter = RELICS.find((r) => r.grade === 'N' && r.slot === 0) ?? RELICS[0];
    next.relicInventory[starter.id] = 1;
    next.relicCodex.push(starter.id);
    bundle.relics.push(starter.id);
  }

  next.updatedAt = now;
  return { ok: true, state: next, data: { rewards: bundle, state: next } };
}

/* ───────────────────────── 채집 ───────────────────────── */

export function gather(state: SaveData, nodeId: string, rng: Random, now = Date.now()): FieldResult<{ materials: Record<string, number>; exploration: number }> {
  const node = GATHER_BY_ID[nodeId];
  if (!node) return { ok: false, error: 'UNKNOWN', state };
  const remain = gatherRemaining(state, nodeId, now);
  if (remain > 0) return { ok: false, error: 'NODE_COOLDOWN', state, message: `${remain}초 후 재생성` };
  const next = clone(state);
  next.fieldState.gatherCooldowns[nodeId] = now + node.cooldownSec * 1000;
  next.fieldProgress.gathers[nodeId] = (next.fieldProgress.gathers[nodeId] ?? 0) + 1;
  const out: Record<string, number> = {};
  for (const y of node.yields) {
    if (rng.next() < y.chance) out[y.material] = (out[y.material] ?? 0) + y.min + rng.int(y.max - y.min + 1);
  }
  if (Object.keys(out).length === 0) out[node.yields[0].material] = 1;
  for (const [id, q] of Object.entries(out)) next.materialInventory[id] = (next.materialInventory[id] ?? 0) + q;
  addExploration(next, node.exploration, now);
  next.battleStats = next.battleStats;
  next.updatedAt = now;
  return { ok: true, state: next, data: { materials: out, exploration: node.exploration } };
}

/* ───────────────────────── 탐험도 보상 ───────────────────────── */

export function explorationRewards(state: SaveData) {
  return EXPLORATION_REWARDS.map((r) => ({ ...r, claimed: state.fieldProgress.exploredClaimed.includes(String(r.pct)) }));
}

export function claimExploration(state: SaveData, pct: 25 | 50 | 75 | 100, now = Date.now()): FieldResult<{ reward: typeof EXPLORATION_REWARDS[number] }> {
  const reward = EXPLORATION_REWARDS.find((r) => r.pct === pct);
  if (!reward) return { ok: false, error: 'UNKNOWN', state };
  if (state.fieldProgress.exploredClaimed.includes(String(pct))) return { ok: false, error: 'ALREADY_CLAIMED', state };
  if (explorationOf(state) < pct) return { ok: false, error: 'NOT_ENOUGH_EXPLORATION', state, message: `탐험도 ${pct}% 필요` };
  const next = clone(state);
  next.fieldProgress.exploredClaimed.push(String(pct));
  next.currencies.gold += reward.gold;
  next.currencies.tickets += reward.tickets;
  next.currencies.essence += reward.essence;
  for (const m of reward.materials) next.materialInventory[m.material] = (next.materialInventory[m.material] ?? 0) + m.qty;
  next.updatedAt = now;
  return { ok: true, state: next, data: { reward } };
}

/* ───────────────────────── 편성 ───────────────────────── */

export function setParty(state: SaveData, ids: number[], now = Date.now()): SaveData {
  const next = clone(state);
  next.party = [...new Set(ids.filter((id) => CHARACTER_BY_ID[id] && ownedCount(next, id) > 0))].slice(0, 5);
  next.updatedAt = now;
  return next;
}

export function autoParty(state: SaveData, size = 3): SaveData {
  const owned = Object.keys(state.cards)
    .map(Number)
    .filter((id) => ownedCount(state, id) > 0 && CHARACTER_BY_ID[id]);
  const order = ['UR', 'SSR', 'SR', 'R', 'N', 'LR'];
  const sorted = owned.sort((a, b) => {
    const ga = order.indexOf(CHARACTER_BY_ID[a].grade);
    const gb = order.indexOf(CHARACTER_BY_ID[b].grade);
    return ga - gb || CHARACTER_BY_ID[b].powerIndex - CHARACTER_BY_ID[a].powerIndex;
  });
  const next = setParty(state, sorted.slice(0, Math.max(3, Math.min(5, size))));
  return next;
}

export function ensureParty(state: SaveData): SaveData {
  if ((state.party ?? []).some((id) => ownedCount(state, id) > 0)) return state;
  return autoParty(state, state.battleSize ?? 3);
}

/* ───────────────────────── 화면용 정보 ───────────────────────── */

export function huntInfo(state: SaveData, ground: HuntGround) {
  return {
    ...ground,
    remaining: spawnRemaining(state, ground.id),
    clears: state.fieldProgress.hunts[ground.id] ?? 0,
    nodes: ground.gather.map((id) => GATHER_BY_ID[id]).filter(Boolean),
    chestDef: CHEST_BY_GRADE[ground.chest],
    power: partyPower(state, state.battleSize ?? 3),
  };
}

export function monsterDropInfo(mon: MonsterDef) {
  return {
    materials: mon.drops.map((d) => ({ material: d.material!, name: MATERIAL_BY_ID[d.material!]?.name ?? d.material, chance: d.chance, min: d.min, max: d.max })),
    relicChance: mon.relicDropPct,
    relicGrades: mon.gradeBoost ?? 0,
  };
}

export function materialSources(materialId: string) {
  const def = MATERIAL_BY_ID[materialId];
  if (!def) return { hunts: [], monsters: [], nodes: [] };
  return {
    hunts: def.hunts.map((id) => ({ id, name: HUNT_BY_ID[id]?.name ?? id })),
    monsters: def.monsters.map((id) => ({ id, name: MONSTER_BY_ID[id]?.name ?? id })),
    nodes: def.nodes.map((id) => ({ id, name: GATHER_BY_ID[id]?.name ?? id })),
  };
}

export function bossInfo(state: SaveData) {
  return {
    zone: BOSS_ZONE,
    monster: BOSS,
    unlocked: bossUnlocked(state),
    eliteKills: state.fieldProgress.eliteKills ?? 0,
    kills: state.fieldProgress.bossKills ?? 0,
    bestRounds: state.fieldProgress.bossBestRounds,
    remaining: bossRemaining(state),
    minions: BOSS_MINIONS.map((id) => MONSTER_BY_ID[id]).filter(Boolean),
  };
}

/* ───────────────────────── 개발 모드 ───────────────────────── */

/** 테스트 전용: 제작 재료·골드 지급(제26장 — 실제 서비스 경로에는 없다) */
export function devGrantField(state: SaveData, now = Date.now()): SaveData {
  const next = clone(state);
  for (const id of ['mat_iron', 'mat_wood', 'mat_leather', 'mat_bone', 'mat_herb', 'mat_crystal', 'mat_silver', 'mat_manastone', 'mat_spiritdust', 'mat_rareherb', 'mat_elitecore', 'mat_manacrystal', 'mat_dragonscale', 'mat_alloy', 'mat_ancientcrystal', 'mat_relicshard']) {
    next.materialInventory[id] = (next.materialInventory[id] ?? 0) + 20;
  }
  next.currencies.gold += 120000;
  next.updatedAt = now;
  return next;
}

/** 테스트 전용: 계정 레벨 즉시 조정(자동전투 해금 검증) */
export function devSetLevel(state: SaveData, level: number, now = Date.now()): SaveData {
  const next = clone(state);
  next.account.level = Math.max(1, Math.min(10, level));
  next.account.xp = XP_STEPS[Math.max(0, Math.min(9, next.account.level - 1))] ?? next.account.xp;
  next.updatedAt = now;
  return next;
}

/** 테스트 전용: 보스 해금(정예 2회 처치 상태로 만든다) */
export function devUnlockBoss(state: SaveData, now = Date.now()): SaveData {
  const next = clone(state);
  next.fieldProgress.eliteKills = Math.max(BOSS_ZONE.unlockEliteKills, next.fieldProgress.eliteKills ?? 0);
  next.fieldProgress.lastBossAt = null;
  next.updatedAt = now;
  return next;
}

export const MONSTER_TIERS: MonsterTier[] = ['normal', 'danger', 'elite', 'rare', 'boss'];
export const FIELD_REGION = REGION;
export const FIELD_HUNTS = HUNTS;
export const FIELD_CHESTS = CHESTS;
export { addRelic };
export type { Attribute, Grade };
