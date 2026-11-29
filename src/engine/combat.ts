// 무명록 3단계 — 공통 전투 엔진 (3대3 프로토타입 · 5대5 확장)
// 규칙 출처: V6.0 제21장 / V6.2 제13·26장 / V6.3 제8장 / 27_combat_sim_verification.md
// - 행동 게이지: 매 틱 `게이지 += 속도/10`, 100에서 행동(게이지 −100), 라운드 = 100틱, 라운드당 최대 2행동
// - 쿨타임: 액티브 사용 후 N행동, 자기 행동마다 −1
// - 결의: 공격 +15, 피격 +8, 100에서 궁극기
// - 피해: 공격력×계수×0.40×상성×(1−방어/(방어+1300))×(1−피해감소)×치명타×변동
// - 상태이상 16종, 행동불가 2회 연속 후 1턴 면역, 회복은 라운드당 최대 체력 25% 상한
import { CHARACTER_BY_ID } from '../data/characters';
import type { Attribute } from '../data/characters';
import { BOSS_MINIONS, MONSTER_BY_ID, type MonsterDef, type MonsterSkill } from '../data/monsters';
import { createRandom } from './rng';
import { CHARACTERS } from '../data/characters';
import { compileCharacter, type CombatSkill, type SkillTargetSpec, type StatMod, type BuffStat } from './skill';
import { CONTROL_KINDS, STATUS_META, type StatusKind } from './status';
import { combatProfile, partyContext, type CombatProfile, type EffectTotals } from './power';
import { ownedCount } from './game';
import type { SaveData } from './types';

export type Side = 'ally' | 'enemy';
export type BattleOutcome = 'ongoing' | 'allyWin' | 'enemyWin' | 'draw';

export interface FighterStats {
  maxHp: number;
  atk: number;
  def: number;
  spd: number;
  crit: number;
  critDmg: number;
  acc: number;
  eva: number;
  effHit: number;
  effRes: number;
}

export interface StatusInst {
  kind: StatusKind;
  stacks: number;
  duration: number;
}

export interface BuffInst {
  stat: BuffStat;
  pct: number;
  turns: number;
  source: string;
}

export interface Fighter {
  uid: string;
  side: Side;
  name: string;
  charId?: number;
  monsterId?: string;
  attribute: Attribute;
  race: string;
  role: string;
  roleKey: string;
  position: '전열' | '후열';
  isBoss?: boolean;
  isMinion?: boolean;
  stats: FighterStats;
  hp: number;
  shield: number;
  gauge: number;
  resolve: number;
  cooldowns: Record<string, number>;
  statuses: StatusInst[];
  buffs: BuffInst[];
  skills: CombatSkill[];
  passives: CombatSkill[];
  effects: EffectTotals;
  reviveUsed: boolean;
  controlChain: number;
  healRound: number;
  actedThisRound: number;
  alive: boolean;
  damageDealt: number;
  damageTaken: number;
  healingDone: number;
  /** 패시브 상시 효과 */
  passiveMods: StatMod[];
  passiveRegen: number;
  passiveCleanse: number;
  statusImmune?: StatusKind;
  dotBoost: number;
  scaling?: { per: 'mark' | 'enemyCount' | 'allyDead'; stat: BuffStat; pct: number };
}

export interface BattleEvent {
  round: number;
  type: 'action' | 'damage' | 'heal' | 'status' | 'death' | 'ultimate' | 'phase' | 'telegraph' | 'info' | 'end' | 'shield' | 'buff';
  text: string;
  uid?: string;
  value?: number;
}

export interface BossRuntime {
  phase: 1 | 2 | 3;
  telegraph: { name: string; coefPct: number } | null;
  shieldUp: boolean;
  weakUntilRound: number;
  enraged: boolean;
  summons: number;
  thresholdsHit: number[];
}

export interface BattleMeta {
  groundId: string;
  label: string;
  boss: boolean;
  size: 3 | 5;
}

export interface BattleState {
  id: string;
  round: number;
  tick: number;
  allies: Fighter[];
  enemies: Fighter[];
  activeUid: string | null;
  awaitingInput: boolean;
  outcome: BattleOutcome;
  auto: boolean;
  speed: 1 | 2;
  rngState: number;
  log: BattleEvent[];
  maxRounds: number;
  meta: BattleMeta;
  boss: BossRuntime | null;
  /** 전투 종료 시 잔여 체력 비율(무승부 판정) */
  allyHpRatio: number;
  enemyHpRatio: number;
}

export const AFFINITY_ADVANTAGE = 1.08;
export const AFFINITY_DISADVANTAGE = 0.95;
export const DAMAGE_COEF = 0.4;
export const DEF_CONST = 1300;
export const MAX_ROUNDS = 30;
export const HEAL_CAP_PCT = 25;

const STRONG: Record<Attribute, Attribute[]> = {
  불: ['자연'], 자연: ['바람'], 바람: ['대지'], 대지: ['번개'], 번개: ['물'], 물: ['불'],
  빛: ['어둠'], 어둠: ['빛'], 공허: [],
};

export function affinity(attacker: Attribute, defender: Attribute): number {
  if (STRONG[attacker]?.includes(defender)) return AFFINITY_ADVANTAGE;
  if (STRONG[defender]?.includes(attacker)) return AFFINITY_DISADVANTAGE;
  return 1;
}

export const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

function rng(state: BattleState): number {
  let a = state.rngState >>> 0;
  a = (a + 0x6d2b79f5) >>> 0;
  let t = a;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  const out = ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  state.rngState = a;
  return out;
}

const clone = <T,>(v: T): T => JSON.parse(JSON.stringify(v)) as T;

const aliveOf = (side: Fighter[]) => side.filter((f) => f.alive && f.hp > 0);
const frontOf = (list: Fighter[]) => list.filter((f) => f.position === '전열');
const backOf = (list: Fighter[]) => list.filter((f) => f.position === '후열');

/* ───────────────────────── 전투 개체 생성 ───────────────────────── */

const emptyEffects = (): EffectTotals => ({
  dmgReduce: 0, lifesteal: 0, healBoost: 0, shieldStart: 0, firstStrike: 0, bossDamage: 0,
  ultimateBoost: 0, counter: 0, cooldownCut: 0, execute: 0, cleanse: 0, resolveGain: 0,
  reviveOnce: 0, regen: 0, statusHit: 0,
});

function allyFighter(charId: number, profile: CombatProfile, index: number, size: number, stars = 0): Fighter {
  const ch = CHARACTER_BY_ID[charId];
  const compiled = compileCharacter(ch, stars);
  const skills = [compiled.basic, ...compiled.actives, compiled.ultimate].filter(Boolean);
  const position = index < 2 ? '전열' : '후열';
  const passiveMods: StatMod[] = [];
  let passiveRegen = 0;
  let passiveCleanse = 0;
  let statusImmune: StatusKind | undefined;
  let dotBoost = 0;
  let scaling: Fighter['scaling'];
  for (const p of compiled.passives) {
    if (!p.passive) continue;
    if (p.passive.trigger.trigger === 'always') passiveMods.push(...p.passive.mods);
    passiveRegen += p.passive.regenPct ?? 0;
    passiveCleanse += p.passive.cleansePerRound ?? 0;
    if (p.passive.statusImmune) statusImmune = p.passive.statusImmune;
    dotBoost += p.passive.dotBoost ?? 0;
    if (p.passive.scaling) scaling = p.passive.scaling;
  }
  const stats: FighterStats = {
    maxHp: profile.stats.hp,
    atk: profile.stats.atk,
    def: profile.stats.def,
    spd: profile.stats.spd,
    crit: profile.stats.crit,
    critDmg: profile.stats.critDmg,
    acc: profile.stats.acc,
    eva: profile.stats.eva,
    effHit: profile.stats.effHit,
    effRes: profile.stats.effRes,
  };
  // 상시 패시브의 % 능력치 반영
  for (const mod of passiveMods) {
    if (mod.stat === 'atk') stats.atk *= 1 + mod.pct / 100;
    if (mod.stat === 'def') stats.def *= 1 + mod.pct / 100;
    if (mod.stat === 'hp') stats.maxHp *= 1 + mod.pct / 100;
    if (mod.stat === 'spd') stats.spd *= 1 + mod.pct / 100;
    if (mod.stat === 'crit') stats.crit += mod.pct;
    if (mod.stat === 'effRes') stats.effRes += mod.pct;
  }
  const effects = { ...emptyEffects(), ...profile.effects };
  const f: Fighter = {
    uid: `A${index}_${charId}`,
    side: 'ally',
    name: ch.name,
    charId,
    attribute: ch.attribute,
    race: ch.race,
    role: ch.role,
    roleKey: ch.roleKey,
    position,
    stats: {
      maxHp: Math.round(stats.maxHp), atk: Math.round(stats.atk), def: Math.round(stats.def),
      spd: Math.round(stats.spd * 10) / 10, crit: Math.round(stats.crit * 10) / 10,
      critDmg: Math.round(stats.critDmg * 10) / 10, acc: Math.round(stats.acc * 10) / 10,
      eva: Math.round(stats.eva * 10) / 10, effHit: Math.round(stats.effHit * 10) / 10,
      effRes: Math.round(stats.effRes * 10) / 10,
    },
    hp: Math.round(stats.maxHp),
    shield: Math.round((stats.maxHp * effects.shieldStart) / 100),
    gauge: Math.min(100, effects.firstStrike),
    resolve: 0,
    cooldowns: {},
    statuses: [],
    buffs: [],
    skills,
    passives: compiled.passives,
    effects,
    reviveUsed: false,
    controlChain: 0,
    healRound: 0,
    actedThisRound: 0,
    alive: true,
    damageDealt: 0,
    damageTaken: 0,
    healingDone: 0,
    passiveMods,
    passiveRegen,
    passiveCleanse,
    statusImmune,
    dotBoost,
    scaling,
  };
  void size;
  return f;
}

function monsterSkillToCombat(mon: MonsterDef, skill: MonsterSkill, index: number): CombatSkill {
  const target: SkillTargetSpec = {
    side: skill.target === 'self' ? 'self' : 'enemy',
    count: skill.target === 'all' ? 99 : skill.target === 'front' || skill.target === 'back' ? 99 : 1,
    row: skill.target === 'front' ? 'front' : skill.target === 'back' ? 'back' : 'any',
    lowest: skill.target === 'lowest',
  };
  return {
    id: `${mon.id}-${index}`,
    charId: 0,
    kind: skill.telegraph ? 'ultimate' : 'active',
    name: skill.name,
    desc: skill.desc,
    powerPct: skill.coefPct,
    damageType: skill.coefPct > 0 ? 'atk' : 'none',
    hits: skill.hits ?? 1,
    healPct: skill.healPct ?? 0,
    shieldPct: /보호막/.test(skill.desc) ? 15 : 0,
    revivePct: 0,
    cleanse: 0,
    cooldown: skill.cooldown ?? 0,
    ultimate: !!skill.telegraph,
    target,
    statuses: (skill.status ?? []).map((s) => ({ kind: s.kind, chance: s.chance / 100, duration: s.duration, stacks: s.stacks ?? 1 })),
    buffs: [],
    condition: null,
    unparsed: false,
  };
}

export function enemyFighter(mon: MonsterDef, index: number, scale = 1, uidPrefix = 'E'): Fighter {
  const skills: CombatSkill[] = [
    { id: `${mon.id}-basic`, charId: 0, kind: 'basic', name: '공격', desc: '기본 공격', powerPct: 100, damageType: 'atk', hits: 1, healPct: 0, shieldPct: 0, revivePct: 0, cleanse: 0, cooldown: 0, ultimate: false, target: { side: 'enemy', count: 1, row: 'any' }, statuses: [], buffs: [], condition: null, unparsed: false },
    ...mon.skills.map((s, i) => monsterSkillToCombat(mon, s, i)),
  ];
  const isBoss = mon.tier === 'boss';
  const position: '전열' | '후열' = isBoss ? '전열' : index < 2 ? '전열' : '후열';
  const hp = Math.round(mon.hp * scale);
  return {
    uid: `${uidPrefix}${index}_${mon.id}`,
    side: 'enemy',
    name: mon.name,
    monsterId: mon.id,
    attribute: mon.attribute,
    race: mon.race,
    role: mon.race,
    roleKey: mon.tier,
    position,
    isBoss,
    isMinion: uidPrefix !== 'E',
    stats: {
      maxHp: hp,
      atk: Math.round(mon.atk * scale),
      def: Math.round(mon.def * scale),
      spd: Math.round(mon.spd * 10) / 10,
      crit: mon.crit,
      critDmg: mon.critDmg,
      acc: 96,
      eva: mon.eva,
      effHit: 18,
      effRes: mon.effRes,
    },
    hp,
    shield: 0,
    gauge: 0,
    resolve: 0,
    cooldowns: {},
    statuses: [],
    buffs: [],
    skills,
    passives: [],
    effects: emptyEffects(),
    reviveUsed: false,
    controlChain: 0,
    healRound: 0,
    actedThisRound: 0,
    alive: true,
    damageDealt: 0,
    damageTaken: 0,
    healingDone: 0,
    passiveMods: [],
    passiveRegen: 0,
    passiveCleanse: 0,
    dotBoost: 0,
  };
}

export interface EncounterSpec {
  monsters: MonsterDef[];
  label: string;
  groundId: string;
  boss?: boolean;
}

/** 저장 상태 + 조우 → 전투 개시 */
export function createBattleFromSave(
  state: SaveData,
  encounter: EncounterSpec,
  opts: { seed: number; auto: boolean; speed?: 1 | 2; size?: 3 | 5 },
): BattleState {
  const size = opts.size ?? state.battleSize ?? 3;
  const ctx = partyContext(state, size);
  const party = ctx.party.slice(0, size);
  const allies = party.map((ch, i) => allyFighter(ch.id, combatProfile(state, ch.id, ctx), i, size, state.cards[String(ch.id)]?.stars ?? 0));
  const enemies = encounter.monsters.slice(0, Math.max(size, 3)).map((m, i) => enemyFighter(m, i));
  return createBattle({ allies, enemies, meta: { groundId: encounter.groundId, label: encounter.label, boss: !!encounter.boss, size }, auto: opts.auto, seed: opts.seed, speed: opts.speed });
}

export function createBattle(opts: {
  allies: Fighter[];
  enemies: Fighter[];
  meta: BattleMeta;
  auto: boolean;
  seed: number;
  speed?: 1 | 2;
}): BattleState {
  const state: BattleState = {
    id: `bt_${opts.seed.toString(36)}`,
    round: 1,
    tick: 0,
    allies: opts.allies,
    enemies: opts.enemies,
    activeUid: null,
    awaitingInput: false,
    outcome: 'ongoing',
    auto: opts.auto,
    speed: opts.speed ?? 1,
    rngState: opts.seed >>> 0 || 1,
    log: [],
    maxRounds: MAX_ROUNDS,
    meta: opts.meta,
    boss: null,
    allyHpRatio: 1,
    enemyHpRatio: 1,
  };
  const boss = opts.enemies.find((e) => e.isBoss);
  if (boss) {
    state.boss = { phase: 1, telegraph: null, shieldUp: false, weakUntilRound: 0, enraged: false, summons: 0, thresholdsHit: [] };
    pushLog(state, 'phase', `${boss.name} — 숲의 뿌리가 깨어난다.`, boss.uid);
  }
  // 4세트 정화·6세트 부활 등은 개체 효과에 이미 반영됨
  pushLog(state, 'info', `전투 시작 · ${opts.meta.label} · ${opts.meta.size}대${opts.meta.size}`, undefined);
  checkEnd(state);
  return state;
}

/* ───────────────────────── 조회 ───────────────────────── */

function pushLog(state: BattleState, type: BattleEvent['type'], text: string, uid?: string, value?: number) {
  state.log.push({ round: state.round, type, text, uid, value });
  if (state.log.length > 120) state.log = state.log.slice(-120);
}

const allFighters = (s: BattleState): Fighter[] => [...s.allies, ...s.enemies];
const findFighter = (s: BattleState, uid: string | null): Fighter | undefined =>
  uid ? allFighters(s).find((f) => f.uid === uid) : undefined;

function statusStacks(f: Fighter, kind: StatusKind): number {
  return f.statuses.filter((s) => s.kind === kind).reduce((a, b) => a + b.stacks, 0);
}

function dynamicPassiveMods(f: Fighter, state: BattleState): StatMod[] {
  const out: StatMod[] = [];
  for (const p of f.passives) {
    if (!p.passive) continue;
    const trig = p.passive.trigger;
    if (trig.trigger === 'always') continue;
    let active = false;
    const allies = f.side === 'ally' ? state.allies : state.enemies;
    const enemies = f.side === 'ally' ? state.enemies : state.allies;
    switch (trig.trigger) {
      case 'hpBelow': active = (f.hp / f.stats.maxHp) * 100 <= (trig.value ?? 50); break;
      case 'hpAbove': active = (f.hp / f.stats.maxHp) * 100 >= (trig.value ?? 50); break;
      case 'allyDead': active = allies.some((a) => !a.alive); break;
      case 'markedEnemy': active = enemies.some((e) => e.alive && statusStacks(e, 'mark') > 0); break;
      case 'enemyLow': active = enemies.some((e) => e.alive && (e.hp / e.stats.maxHp) * 100 <= (trig.value ?? 50)); break;
      case 'enemyBurning': active = enemies.some((e) => e.alive && statusStacks(e, 'burn') > 0); break;
      case 'enemyPoisoned': active = enemies.some((e) => e.alive && statusStacks(e, 'poison') > 0); break;
      case 'enemyShocked': active = enemies.some((e) => e.alive && statusStacks(e, 'shock') > 0); break;
      case 'allyHurt': active = allies.some((a) => a.alive && a.damageTaken > 0); break;
      default: active = false;
    }
    if (active) out.push(...p.passive.mods);
  }
  if (f.scaling) {
    const enemies = f.side === 'ally' ? state.enemies : state.allies;
    if (f.scaling.per === 'mark') {
      const marks = Math.min(3, enemies.reduce((a, e) => a + statusStacks(e, 'mark'), 0));
      out.push({ stat: f.scaling.stat, pct: f.scaling.pct * marks });
    }
  }
  return out;
}

export function effectiveStat(f: Fighter, stat: BuffStat, state: BattleState): number {
  const base = stat === 'hp' ? f.stats.maxHp : (f.stats as unknown as Record<string, number>)[stat] ?? 0;
  let pct = 0;
  for (const b of f.buffs) if (b.stat === stat && b.turns > 0) pct += b.pct;
  for (const p of dynamicPassiveMods(f, state)) if (p.stat === stat) pct += p.pct;
  if (stat === 'def') pct -= statusStacks(f, 'defDown') * 10;
  if (stat === 'spd') pct -= statusStacks(f, 'slow') * 15;
  if (stat === 'acc') pct -= statusStacks(f, 'accDown') * 10;
  pct = clamp(pct, -60, 60);
  if (stat === 'crit' || stat === 'critDmg' || stat === 'acc' || stat === 'eva' || stat === 'effHit' || stat === 'effRes') {
    return Math.max(0, base + pct);
  }
  return Math.max(1, base * (1 + pct / 100));
}

const isControlled = (f: Fighter) => f.statuses.some((s) => CONTROL_KINDS.includes(s.kind) && s.duration > 0);
const isSilenced = (f: Fighter) => statusStacks(f, 'silence') > 0;

/* ───────────────────────── 피해·회복 ───────────────────────── */

export function applyStatus(state: BattleState, source: Fighter, target: Fighter, kind: StatusKind, stacks: number, duration: number, chance: number) {
  if (!target.alive) return;
  if (target.statusImmune === kind) {
    pushLog(state, 'status', `${target.name} — ${STATUS_META[kind].name} 면역`, target.uid);
    return;
  }
  const resistChance = clamp((effectiveStat(source, 'effHit', state) - effectiveStat(target, 'effRes', state)), 20, 90) / 100;
  const finalChance = clamp((resistChance + chance) / 2, 0.05, 0.9);
  if (rng(state) > finalChance) {
    pushLog(state, 'status', `${target.name} — ${STATUS_META[kind].name} 저항`, target.uid);
    return;
  }
  if (CONTROL_KINDS.includes(kind)) {
    if (target.controlChain >= 2) {
      target.controlChain = 0;
      pushLog(state, 'status', `${target.name} — 연속 행동 불가 면역 발동`, target.uid);
      return;
    }
    target.controlChain += 1;
  }
  const meta = STATUS_META[kind];
  const existing = target.statuses.find((s) => s.kind === kind);
  if (existing) {
    existing.stacks = Math.min(meta.maxStacks, existing.stacks + stacks);
    existing.duration = Math.max(existing.duration, duration);
  } else {
    target.statuses.push({ kind, stacks: Math.min(meta.maxStacks, stacks), duration });
  }
  pushLog(state, 'status', `${target.name} — ${meta.name} ${stacks > 1 ? `${stacks}중첩 ` : ''}(${duration}턴)`, target.uid);
}

function healUnit(state: BattleState, target: Fighter, amountPct: number, source: string) {
  if (!target.alive) return 0;
  if (statusStacks(target, 'healBlock') > 0) {
    pushLog(state, 'heal', `${target.name} — 회복 봉인으로 회복 불가`, target.uid);
    return 0;
  }
  const curse = statusStacks(target, 'curse') > 0 ? 0.5 : 1;
  // 보스전: 수호자의 '회복 방해' — 아군이 받는 회복 -40%
  const bossSuppress = state.boss && target.side === 'ally' ? 0.6 : 1;
  const boost = 1 + (target.effects.healBoost + buffValue(target, 'healBoost')) / 100;
  const cap = (target.stats.maxHp * HEAL_CAP_PCT * Math.max(0.5, boost)) / 100;
  const room = Math.max(0, cap - target.healRound);
  const raw = (target.stats.maxHp * amountPct) / 100 * boost * curse * bossSuppress;
  const amount = Math.max(0, Math.min(raw, room, target.stats.maxHp - target.hp));
  if (amount <= 0) {
    pushLog(state, 'heal', `${target.name} — 회복 상한 도달`, target.uid);
    return 0;
  }
  target.hp = Math.min(target.stats.maxHp, target.hp + amount);
  target.healRound += amount;
  target.healingDone += amount;
  pushLog(state, 'heal', `${target.name} +${Math.round(amount)} (${source})`, target.uid, Math.round(amount));
  return amount;
}

function buffValue(f: Fighter, stat: BuffStat): number {
  return f.buffs.filter((b) => b.stat === stat && b.turns > 0).reduce((a, b) => a + b.pct, 0);
}

function applyMods(state: BattleState, target: Fighter, mods: StatMod[], turns: number, source: string, asDebuff: boolean) {
  for (const mod of mods) {
    let pct = mod.pct;
    if (asDebuff) pct = -Math.abs(pct);
    if (pct === 0) continue;
    // 받는 피해 감소는 양수 = 감소
    const stat = mod.stat;
    if (stat === 'hp' || stat === 'goldRate' || stat === 'expRate' || stat === 'dotBoost' || stat === 'regen' || stat === 'resolveGain') continue;
    target.buffs.push({ stat, pct, turns: Math.max(1, mod.turns ?? turns), source });
  }
  if (mods.length) pushLog(state, 'buff', `${target.name} — ${source} 효과`, target.uid);
}

function damageUnit(
  state: BattleState,
  attacker: Fighter,
  defender: Fighter,
  skill: CombatSkill,
  powerPct: number,
  damageType: CombatSkill['damageType'],
): number {
  if (!defender.alive) return 0;
  const acc = clamp(effectiveStat(attacker, 'acc', state) - effectiveStat(defender, 'eva', state), 60, 100) / 100;
  if (rng(state) > acc) {
    pushLog(state, 'info', `${attacker.name}의 ${skill.name} — ${defender.name} 회피`, defender.uid);
    return 0;
  }
  let raw: number;
  if (damageType === 'maxHp') raw = (defender.stats.maxHp * powerPct) / 100;
  else if (damageType === 'missingHp') raw = ((defender.stats.maxHp - defender.hp) * powerPct) / 100;
  else raw = (effectiveStat(attacker, 'atk', state) * powerPct) / 100;

  const aff = affinity(attacker.attribute, defender.attribute);
  let dmg = raw * DAMAGE_COEF * aff * (1 + (skill.hits - 1) * 0.55);
  if (damageType === 'atk') {
    const def = effectiveStat(defender, 'def', state) * (state.boss && defender.isBoss && state.boss.weakUntilRound >= state.round ? 0.8 : 1);
    dmg *= 1 - def / (def + DEF_CONST);
  }
  dmg *= 1 - Math.min(60, defender.effects.dmgReduce + buffValue(defender, 'dmgReduce')) / 100;
  dmg *= 1 + statusStacks(defender, 'mark') * 0.1;
  dmg *= 1 + statusStacks(defender, 'shock') * 0.08;
  if (state.boss && defender.isBoss && state.boss.weakUntilRound >= state.round) dmg *= 1.3;
  if (defender.isBoss || defender.isMinion) dmg *= 1 + attacker.effects.bossDamage / 100;
  if (defender.hp / defender.stats.maxHp <= 0.3) dmg *= 1 + attacker.effects.execute / 100;
  if (skill.ultimate) dmg *= 1 + attacker.effects.ultimateBoost / 100;
  const critChance = clamp(effectiveStat(attacker, 'crit', state), 0, 75) / 100;
  const crit = rng(state) < critChance;
  if (crit) dmg *= 1 + attacker.stats.critDmg / 100;
  dmg *= 0.92 + rng(state) * 0.16;
  dmg = Math.max(1, Math.round(dmg * (skill.hits > 1 ? 1 : 1)));

  // 보스 보호막: 피해 50% 감소, 보호막이 먼저 흡수
  if (state.boss && defender.isBoss && state.boss.shieldUp && defender.shield > 0) {
    dmg = Math.round(dmg * 0.5);
    const absorbed = Math.min(defender.shield, dmg);
    defender.shield -= absorbed;
    dmg -= absorbed;
    if (defender.shield <= 0) {
      state.boss.shieldUp = false;
      state.boss.weakUntilRound = state.round + 2;
      pushLog(state, 'phase', `${defender.name} — 보호막 파괴 · 약점 노출 (${state.round + 2}라운드까지)`, defender.uid);
    }
  }
  if (defender.shield > 0 && dmg > 0) {
    const absorbed = Math.min(defender.shield, dmg);
    defender.shield -= absorbed;
    dmg -= absorbed;
  }
  if (dmg > 0) {
    defender.hp = Math.max(0, defender.hp - dmg);
    defender.damageTaken += dmg;
    attacker.damageDealt += dmg;
    pushLog(state, 'damage', `${attacker.name} → ${defender.name} ${Math.round(dmg)}${crit ? ' (치명타)' : ''}${aff > 1 ? ' (상성 우위)' : aff < 1 ? ' (불리)' : ''}`, defender.uid, Math.round(dmg));
  } else {
    pushLog(state, 'shield', `${defender.name} — 보호막이 피해를 흡수`, defender.uid);
  }
  // 흡혈
  if (attacker.effects.lifesteal > 0 && dmg > 0) {
    healUnit(state, attacker, (dmg * attacker.effects.lifesteal) / 100 / attacker.stats.maxHp * 100, '흡혈');
  }
  // 결의
  attacker.resolve = Math.min(100, attacker.resolve + 15 * (1 + attacker.effects.resolveGain / 100));
  defender.resolve = Math.min(100, defender.resolve + 8);
  if (defender.hp <= 0) handleDeath(state, defender, attacker);
  // 반격
  if (defender.alive && attacker.alive && defender.effects.counter > 0 && rng(state) < 0.5) {
    const counterDmg = Math.round((effectiveStat(defender, 'atk', state) * defender.effects.counter) / 100 * DAMAGE_COEF * (1 - effectiveStat(attacker, 'def', state) / (effectiveStat(attacker, 'def', state) + DEF_CONST)));
    attacker.hp = Math.max(0, attacker.hp - counterDmg);
    attacker.damageTaken += counterDmg;
    pushLog(state, 'damage', `${defender.name} 반격 → ${attacker.name} ${counterDmg}`, attacker.uid);
    if (attacker.hp <= 0) handleDeath(state, attacker, defender);
  }
  return dmg;
}

function handleDeath(state: BattleState, f: Fighter, killer: Fighter) {
  if (f.hp > 0) return;
  if (!f.reviveUsed && f.effects.reviveOnce > 0) {
    f.reviveUsed = true;
    f.hp = Math.round((f.stats.maxHp * f.effects.reviveOnce) / 100);
    pushLog(state, 'heal', `${f.name} — 부활 (최대 체력 ${f.effects.reviveOnce}%)`, f.uid);
    return;
  }
  f.alive = false;
  f.hp = 0;
  pushLog(state, 'death', `${f.name} 쓰러짐`, f.uid);
  // 처치 시 아군 게이지·결의
  const allies = killer.side === 'ally' ? state.allies : state.enemies;
  for (const ally of allies) {
    if (!ally.alive) continue;
    for (const p of ally.passives) {
      if (p.passive?.trigger.trigger === 'onKill') {
        ally.resolve = Math.min(100, ally.resolve + 10);
      }
    }
  }
  void killer;
}

/* ───────────────────────── 대상 선택 ───────────────────────── */

export function selectTargets(state: BattleState, actor: Fighter, skill: CombatSkill, chosenUid?: string): Fighter[] {
  const spec = skill.target;
  if (spec.side === 'self') return [actor];
  const poolSide = spec.side === 'ally' ? (actor.side === 'ally' ? state.allies : state.enemies) : (actor.side === 'ally' ? state.enemies : state.allies);
  let pool = spec.dead ? poolSide.filter((f) => !f.alive) : poolSide.filter((f) => f.alive);
  if (spec.row === 'front' && frontOf(pool).length) pool = frontOf(pool);
  if (spec.row === 'back' && backOf(pool).length) pool = backOf(pool);
  if (spec.marked) {
    const marked = pool.filter((f) => statusStacks(f, 'mark') > 0);
    if (marked.length) pool = marked;
  }
  if (spec.race) {
    const byRace = pool.filter((f) => f.race === spec.race || (spec.race === '수인' && f.race === '야수'));
    if (byRace.length) pool = byRace;
  }
  if (spec.attribute) {
    const byAttr = pool.filter((f) => f.attribute === spec.attribute);
    if (byAttr.length) pool = byAttr;
  }
  if (spec.role) {
    const byRole = pool.filter((f) => f.role.includes(spec.role!) || f.roleKey === spec.role);
    if (byRole.length) pool = byRole;
  }
  if (spec.lowest) pool = [...pool].sort((a, b) => a.hp / a.stats.maxHp - b.hp / b.stats.maxHp);
  if (spec.count === 1 && chosenUid) {
    const chosen = pool.find((f) => f.uid === chosenUid);
    if (chosen) return [chosen];
  }
  if (spec.count >= pool.length) return pool;
  return pool.slice(0, spec.count);
}

/* ───────────────────────── 행동 ───────────────────────── */

export interface ActionPreview {
  skill: CombatSkill;
  ready: boolean;
  reason: string;
}

export function usableSkills(state: BattleState, uid: string): ActionPreview[] {
  const f = findFighter(state, uid);
  if (!f) return [];
  const silenced = isSilenced(f);
  return f.skills.map((s) => {
    if (s.kind === 'ultimate') {
      if (silenced) return { skill: s, ready: false, reason: '봉인' };
      if (f.resolve < 100) return { skill: s, ready: false, reason: `결의 ${Math.floor(f.resolve)}/100` };
      return { skill: s, ready: true, reason: '결의 100' };
    }
    const cd = f.cooldowns[s.id] ?? 0;
    if (s.kind === 'active' && silenced) return { skill: s, ready: false, reason: '봉인' };
    if (cd > 0) return { skill: s, ready: false, reason: `쿨타임 ${cd}` };
    return { skill: s, ready: true, reason: s.kind === 'basic' ? '기본 공격' : '사용 가능' };
  });
}

function performSkill(state: BattleState, actor: Fighter, skill: CombatSkill, chosenUid?: string) {
  if (skill.kind === 'ultimate') {
    actor.resolve = 0;
    pushLog(state, 'ultimate', `${actor.name} — 궁극기 「${skill.name}」`, actor.uid);
  } else {
    pushLog(state, 'action', `${actor.name} — ${skill.name}`, actor.uid);
  }
  const cd = Math.max(0, skill.cooldown - actor.effects.cooldownCut);
  if (cd > 0) actor.cooldowns[skill.id] = cd;

  const targets = selectTargets(state, actor, skill, chosenUid);
  if (!targets.length) {
    pushLog(state, 'info', `${actor.name} — 대상 없음`, actor.uid);
    return;
  }
  // 전체 대상 피해는 계수를 나눠 적용(단일 대상이 압도하지 않게)
  const spread = skill.target.count === 99 && targets.length > 1 && skill.powerPct > 0 ? 0.72 : 1;
  for (const target of targets) {
    if (skill.powerPct > 0 && target.alive) {
      damageUnit(state, actor, target, skill, skill.powerPct * spread, skill.damageType);
    }
    if (skill.healPct > 0) healUnit(state, target, skill.healPct, skill.name);
    if (skill.shieldPct > 0 && target.alive) {
      const amount = Math.round((target.stats.maxHp * skill.shieldPct) / 100);
      target.shield += amount;
      pushLog(state, 'shield', `${target.name} — 보호막 ${amount}`, target.uid);
    }
    if (skill.revivePct > 0 && !target.alive && !target.reviveUsed) {
      target.reviveUsed = true;
      target.alive = true;
      target.hp = Math.round((target.stats.maxHp * skill.revivePct) / 100);
      pushLog(state, 'heal', `${target.name} — 부활 (${skill.revivePct}%)`, target.uid);
    }
    if (skill.cleanse > 0 && target.alive) {
      const removable = [...target.statuses];
      const removed = removable.slice(0, skill.cleanse);
      target.statuses = target.statuses.filter((s) => !removed.includes(s));
      if (removed.length) pushLog(state, 'status', `${target.name} — 상태이상 ${removed.length}개 정화`, target.uid);
    }
    const asDebuff = target.side !== actor.side;
    if (skill.buffs.length) applyMods(state, target, skill.buffs, 2, skill.name, asDebuff);
    for (const st of skill.statuses) {
      if (target.alive) applyStatus(state, actor, target, st.kind, st.stacks, st.duration, st.chance);
    }
  }
  // 공격 후 이 유닛 자신의 부가 회복(흡혈은 damageUnit에서 처리)
  if (skill.kind === 'basic' || skill.kind === 'active') {
    for (const p of actor.passives) {
      if (p.passive?.trigger.trigger === 'onHit' && p.passive.mods.length) {
        for (const mod of p.passive.mods) actor.buffs.push({ stat: mod.stat, pct: mod.pct, turns: 1, source: p.name });
      }
    }
  }
}

export function playerAct(state: BattleState, uid: string, skillId: string, targetUid?: string): BattleState {
  if (state.outcome !== 'ongoing' || !state.awaitingInput) return state;
  const f = findFighter(state, uid);
  if (!f || !f.alive) return state;
  const usable = usableSkills(state, uid).find((u) => u.skill.id === skillId && u.ready);
  if (!usable) return state;
  const next = clone(state);
  const actor = findFighter(next, uid)!;
  const skill = usable.skill;
  tickCooldowns(actor);
  performSkill(next, actor, skill, targetUid);
  finishAction(next, actor);
  next.awaitingInput = false;
  next.activeUid = null;
  checkEnd(next);
  return next;
}

function finishAction(state: BattleState, actor: Fighter) {
  actor.actedThisRound += 1;
  state.activeUid = null;
}

/** 자기 행동 시작 시 쿨타임 1 감소(사용한 스킬은 사용 직후 새 쿨타임이 설정된다) */
function tickCooldowns(actor: Fighter) {
  for (const id of Object.keys(actor.cooldowns)) {
    actor.cooldowns[id] = Math.max(0, actor.cooldowns[id] - 1);
  }
}

/* ───────────────────────── AI ───────────────────────── */

function chooseAutoSkill(state: BattleState, actor: Fighter): { skill: CombatSkill; targetUid?: string } {
  const usable = usableSkills(state, actor.uid).filter((u) => u.ready);
  const allies = actor.side === 'ally' ? state.allies : state.enemies;
  const enemies = actor.side === 'ally' ? state.enemies : state.allies;
  const ult = usable.find((u) => u.skill.kind === 'ultimate' && u.skill.powerPct > 0);
  if (ult && rng(state) < 0.85) return { skill: ult.skill };
  const heal = usable.find((u) => u.skill.healPct > 0 || u.skill.shieldPct > 0);
  const hurt = [...allies].filter((a) => a.alive).sort((a, b) => a.hp / a.stats.maxHp - b.hp / b.stats.maxHp)[0];
  if (heal && hurt && hurt.hp / hurt.stats.maxHp < 0.55) return { skill: heal.skill, targetUid: hurt.uid };
  const attack = usable
    .filter((u) => u.skill.powerPct > 0)
    .sort((a, b) => b.skill.powerPct * (b.skill.target.count === 99 ? 1.4 : 1) - a.skill.powerPct * (a.skill.target.count === 99 ? 1.4 : 1))[0];
  if (attack) {
    const killable = enemies.filter((e) => e.alive).sort((a, b) => a.hp - b.hp)[0];
    return { skill: attack.skill, targetUid: killable?.uid };
  }
  const fallback = usable[0] ?? { skill: actor.skills[0] };
  return { skill: fallback.skill };
}

function bossSpecial(state: BattleState, boss: Fighter): boolean {
  const rt = state.boss!;
  const hpPct = (boss.hp / boss.stats.maxHp) * 100;
  if (rt.telegraph) {
    const t = rt.telegraph;
    rt.telegraph = null;
    pushLog(state, 'phase', `${boss.name} — 예고된 강공격 「${t.name}」 발동!`, boss.uid);
    const targets = aliveOf(state.allies);
    const spread = 0.8;
    const heavy: CombatSkill = {
      id: 'boss_telegraph', charId: 0, kind: 'ultimate', name: t.name, desc: '예고된 강공격',
      powerPct: t.coefPct, damageType: 'atk', hits: 1, healPct: 0, shieldPct: 0, revivePct: 0,
      cleanse: 0, cooldown: 0, ultimate: true,
      target: { side: 'enemy', count: 99, row: 'any' }, statuses: [], buffs: [], condition: null, unparsed: false,
    };
    for (const target of targets) {
      damageUnit(state, boss, target, heavy, t.coefPct * spread, 'atk');
      if (target.alive) applyStatus(state, boss, target, 'stun', 1, 1, 0.25);
    }
    return true;
  }
  if (hpPct <= 70 && !rt.thresholdsHit.includes(70)) {
    rt.thresholdsHit.push(70);
    rt.phase = 2;
    rt.shieldUp = true;
    boss.shield = Math.round(boss.stats.maxHp * 0.15);
    pushLog(state, 'phase', `${boss.name} — 「숲의 보호막」 전개 · 부하 소환`, boss.uid);
    summonMinion(state, boss);
    return true;
  }
  if (hpPct <= 45 && !rt.thresholdsHit.includes(45)) {
    rt.thresholdsHit.push(45);
    rt.phase = 3;
    pushLog(state, 'phase', `${boss.name} — 뿌리가 갈라지며 부하를 부른다`, boss.uid);
    summonMinion(state, boss);
    summonMinion(state, boss);
    return true;
  }
  if (hpPct <= 20 && !rt.enraged) {
    rt.enraged = true;
    boss.buffs.push({ stat: 'atk', pct: 25, turns: 99, source: '광폭화' });
    boss.buffs.push({ stat: 'spd', pct: 25, turns: 99, source: '광폭화' });
    pushLog(state, 'phase', `${boss.name} — 광폭화! 공격력·속도 +25%`, boss.uid);
    return true;
  }
  return false;
}

function summonMinion(state: BattleState, boss: Fighter) {
  if (state.boss!.summons >= 2) return;
  if (aliveOf(state.enemies).length >= 5) return;
  const id = BOSS_MINIONS[state.boss!.summons % BOSS_MINIONS.length];
  const def = MONSTER_BY_ID[id];
  const minion = enemyFighter(def, state.enemies.length, 1.15, 'M');
  minion.uid = `M${state.boss!.summons}_${id}`;
  minion.position = '전열';
  state.enemies.push(minion);
  state.boss!.summons += 1;
  pushLog(state, 'phase', `부하 「${def.name}」 출현`, minion.uid);
}

function chooseEnemySkill(state: BattleState, actor: Fighter): { skill: CombatSkill; targetUid?: string } {
  const usable = usableSkills(state, actor.uid).filter((u) => u.ready);
  const allies = state.enemies;
  const lowest = [...allies].filter((a) => a.alive).sort((a, b) => a.hp / a.stats.maxHp - b.hp / b.stats.maxHp)[0];
  const heal = usable.find((u) => u.skill.healPct > 0);
  if (heal && lowest && lowest.hp / lowest.stats.maxHp < 0.45) return { skill: heal.skill, targetUid: lowest.uid };
  const telegraph = usable.find((u) => u.skill.ultimate && u.skill.powerPct > 0);
  if (actor.isBoss && telegraph && state.round >= 2) {
    state.boss!.telegraph = { name: telegraph.skill.name, coefPct: telegraph.skill.powerPct };
    pushLog(state, 'telegraph', `${actor.name} — 「${telegraph.skill.name}」 준비. 다음 행동에 아군 전체 강타!`, actor.uid);
    return { skill: { ...telegraph.skill, powerPct: 0, damageType: 'none', id: `${telegraph.skill.id}-telegraph`, name: `${telegraph.skill.name} (예고)` }, targetUid: undefined };
  }
  const attack = usable
    .filter((u) => u.skill.powerPct > 0 && !u.skill.ultimate)
    .sort((a, b) => b.skill.powerPct * (b.skill.target.count === 99 ? 1.35 : 1) - a.skill.powerPct * (a.skill.target.count === 99 ? 1.35 : 1))[0];
  if (attack) {
    const killable = [...state.allies].filter((a) => a.alive).sort((a, b) => a.hp - b.hp)[0];
    return { skill: attack.skill, targetUid: killable?.uid };
  }
  return { skill: actor.skills[0] };
}

/* ───────────────────────── 라운드 진행 ───────────────────────── */

function endRound(state: BattleState) {
  for (const f of allFighters(state)) {
    if (!f.alive) continue;
    // 지속 피해
    const burn = statusStacks(f, 'burn');
    const poison = statusStacks(f, 'poison');
    const bleed = statusStacks(f, 'bleed');
    if (burn || poison || bleed) {
      let dot = 0;
      if (burn) dot += effectiveStat(f, 'atk', state) * 0.3 * burn;
      if (poison) dot += f.stats.maxHp * 0.02 * poison;
      if (bleed) dot += effectiveStat(f, 'atk', state) * 0.25 * bleed;
      dot = Math.round(dot * (1 + f.dotBoost / 100));
      if (f.shield > 0) {
        const absorbed = Math.min(f.shield, dot);
        f.shield -= absorbed;
        dot -= absorbed;
      }
      if (dot > 0) {
        f.hp = Math.max(0, f.hp - dot);
        f.damageTaken += dot;
        pushLog(state, 'damage', `${f.name} — 지속 피해 ${dot}`, f.uid, dot);
      }
      if (f.hp <= 0) handleDeath(state, f, f);
    }
    // 재생
    const regen = f.effects.regen + f.passiveRegen + (f.buffs.find((b) => b.stat === 'regen')?.pct ?? 0);
    if (regen > 0) healUnit(state, f, regen, '재생');
    // 상태이상 지속 감소
    f.statuses = f.statuses
      .map((s) => (CONTROL_KINDS.includes(s.kind) ? s : { ...s, duration: s.duration - 1 }))
      .filter((s) => s.duration > 0);
    f.buffs = f.buffs.map((b) => ({ ...b, turns: b.turns - 1 })).filter((b) => b.turns > 0);
    f.healRound = 0;
    f.actedThisRound = 0;
    if (f.controlChain > 0 && !isControlled(f)) f.controlChain = 0;
    // 4세트 정화
    if (f.effects.cleanse > 0) {
      const target = aliveOf(f.side === 'ally' ? state.allies : state.enemies).sort((a, b) => b.statuses.length - a.statuses.length)[0];
      if (target && target.statuses.length) {
        target.statuses.pop();
        pushLog(state, 'status', `${target.name} — 세트 효과로 상태이상 1개 정화`, target.uid);
      }
    }
    if (f.passiveCleanse > 0) {
      const target = aliveOf(f.side === 'ally' ? state.allies : state.enemies).sort((a, b) => b.statuses.length - a.statuses.length)[0];
      if (target && target.statuses.length) {
        target.statuses.pop();
        pushLog(state, 'status', `${target.name} — ${f.name}의 정화`, target.uid);
      }
    }
  }
  // 보스 소프트 인레이지 — 10라운드부터 매 라운드 공격력 +8%(무한 회복·장기전 방지)
  if (state.boss) {
    const boss = state.enemies.find((e) => e.isBoss && e.alive);
    if (boss && state.round >= 10) {
      boss.buffs.push({ stat: 'atk', pct: 8, turns: 99, source: '분노' });
      if (state.round % 3 === 0) pushLog(state, 'phase', `${boss.name} — 분노가 깊어진다 (공격력 상승)`, boss.uid);
    }
  }
  state.tick -= 100;
  state.round += 1;
  checkEnd(state);
  if (state.outcome === 'ongoing') pushLog(state, 'info', `— ${state.round}라운드 —`, undefined);
}

function checkEnd(state: BattleState) {
  if (state.outcome !== 'ongoing') return;
  const allies = aliveOf(state.allies);
  const enemies = aliveOf(state.enemies);
  state.allyHpRatio = state.allies.reduce((a, b) => a + b.hp, 0) / Math.max(1, state.allies.reduce((a, b) => a + b.stats.maxHp, 0));
  state.enemyHpRatio = state.enemies.reduce((a, b) => a + b.hp, 0) / Math.max(1, state.enemies.reduce((a, b) => a + b.stats.maxHp, 0));
  if (enemies.length === 0) {
    state.outcome = 'allyWin';
    state.awaitingInput = false;
    pushLog(state, 'end', `전투 승리 — ${state.round}라운드`, undefined);
    return;
  }
  if (allies.length === 0) {
    state.outcome = 'enemyWin';
    state.awaitingInput = false;
    pushLog(state, 'end', `전투 패배 — ${state.round}라운드`, undefined);
    return;
  }
  if (state.round > state.maxRounds) {
    state.outcome = 'draw';
    state.awaitingInput = false;
    pushLog(state, 'end', `무승부 — ${state.maxRounds}라운드 초과`, undefined);
    return;
  }
}

function nextTickToActor(state: BattleState): number {
  let min = 100 - state.tick;
  for (const f of allFighters(state)) {
    if (!f.alive || f.actedThisRound >= 2) continue;
    const rate = effectiveStat(f, 'spd', state) / 10;
    if (rate <= 0) continue;
    const need = Math.max(1, Math.ceil((100 - f.gauge) / rate));
    if (need < min) min = need;
  }
  return Math.max(1, min);
}

function pickActor(state: BattleState): Fighter | null {
  const ready = allFighters(state).filter((f) => f.alive && f.gauge >= 100 && f.actedThisRound < 2);
  if (!ready.length) return null;
  ready.sort((a, b) => b.gauge - a.gauge || effectiveStat(b, 'spd', state) - effectiveStat(a, 'spd', state) || a.uid.localeCompare(b.uid));
  return ready[0];
}

/** 한 행동을 진행한다. 수동 아군 차례가 되면 awaitingInput=true 로 멈춘다. */
export function stepBattle(input: BattleState): BattleState {
  if (input.outcome !== 'ongoing') return input;
  // React 상태로 쓰이므로 입력을 변형하지 않고 복제본에서 진행한다(같은 참조 반환 시 리렌더가 멈춘다).
  let state = clone(input);
  for (let guard = 0; guard < 120; guard++) {
    if (state.outcome !== 'ongoing') return state;
    if (state.awaitingInput) return state;
    if (state.tick >= 100) {
      endRound(state);
      continue;
    }
    const wait = nextTickToActor(state);
    state.tick += wait;
    for (const f of allFighters(state)) {
      if (!f.alive) continue;
      f.gauge = Math.min(200, f.gauge + (effectiveStat(f, 'spd', state) / 10) * wait);
    }
    if (state.tick >= 100) continue;
    const actor = pickActor(state);
    if (!actor) continue;
    actor.gauge = Math.max(0, actor.gauge - 100);
    // 행동 불가
    if (isControlled(actor)) {
      pushLog(state, 'status', `${actor.name} — 행동 불가`, actor.uid);
      const control = actor.statuses.find((s) => CONTROL_KINDS.includes(s.kind));
      if (control) {
        control.duration -= 1;
        if (control.duration <= 0) actor.statuses = actor.statuses.filter((s) => s !== control);
      }
      actor.actedThisRound += 1;
      tickCooldowns(actor);
      continue;
    }
    // 보스 특수 패턴
    if (actor.isBoss && bossSpecial(state, actor)) {
      actor.actedThisRound += 1;
      checkEnd(state);
      continue;
    }
    // 수동 아군
    if (actor.side === 'ally' && !state.auto) {
      state.awaitingInput = true;
      state.activeUid = actor.uid;
      return state;
    }
    // 자동 진행
    tickCooldowns(actor);
    const choice = actor.side === 'enemy' ? chooseEnemySkill(state, actor) : chooseAutoSkill(state, actor);
    performSkill(state, actor, choice.skill, choice.targetUid);
    finishAction(state, actor);
    checkEnd(state);
    return state;
  }
  return state;
}

/** 자동 전투를 끝까지 진행(테스트·자동사냥·자동전투용) */
export function autoResolve(input: BattleState): BattleState {
  let state = { ...input, auto: true };
  let guard = 0;
  while (state.outcome === 'ongoing' && guard++ < 600) {
    state = stepBattle(state);
  }
  return state;
}

/** 수동 전투에서 자동전투로 전환 */
export function setBattleAuto(state: BattleState, auto: boolean): BattleState {
  const next = clone(state);
  next.auto = auto;
  if (auto) next.awaitingInput = false;
  return next;
}

export function battleSummary(state: BattleState) {
  return {
    outcome: state.outcome,
    rounds: state.round,
    allyHpRatio: state.allyHpRatio,
    enemyHpRatio: state.enemyHpRatio,
    damage: {
      ally: state.allies.reduce((a, b) => a + b.damageDealt, 0),
      enemy: state.enemies.reduce((a, b) => a + b.damageDealt, 0),
    },
    healing: state.allies.reduce((a, b) => a + b.healingDone, 0),
    survivors: state.allies.filter((a) => a.alive).length,
  };
}

/* ───────────────────────── 계정 레벨 해금 ───────────────────────── */

export const AUTO_UNLOCK_LEVEL = 10;
export const canAuto = (accountLevel: number): boolean => accountLevel >= AUTO_UNLOCK_LEVEL;

/** 테스트·개발 모드: 파티를 즉석에서 구성(보유 캐릭터 우선) */
export function testParty(state: SaveData, size = 3): number[] {
  const owned = Object.keys(state.cards)
    .map((k) => Number(k))
    .filter((id) => ownedCount(state, id) > 0 && CHARACTER_BY_ID[id]);
  const order = ['UR', 'SSR', 'SR', 'R', 'N', 'LR'];
  return owned.sort((a, b) => order.indexOf(CHARACTER_BY_ID[a].grade) - order.indexOf(CHARACTER_BY_ID[b].grade)).slice(0, size);
}

export { CHARACTERS, createRandom };
