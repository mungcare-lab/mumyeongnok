// 무명록 3단계 — 전투력·유물·시너지 합산 (화면과 전투가 같은 계산을 쓴다)
import { CHARACTER_BY_ID, CHARACTERS } from '../data/characters';
import type { Character, Grade } from '../data/characters';
import { AWAKEN_STAT_PCT, COLLECTION_CAP } from '../data/config';
import { RELIC_BY_ID, RELIC_SETS, RELIC_SLOTS, setBonusTotals, type RelicStats } from '../data/relics';
import { bonusTotals, ownedCount } from './game';
import { compileCharacter, type BuffStat, type StatMod } from './skill';
import type { SaveData } from './types';

export const emptyLoadout = (): (string | null)[] => [null, null, null, null, null, null];

export function loadoutOf(state: SaveData, charId: number): (string | null)[] {
  const raw = state.relicLoadouts?.[String(charId)];
  if (!raw) return emptyLoadout();
  const fixed = emptyLoadout();
  for (let i = 0; i < 6; i++) fixed[i] = typeof raw[i] === 'string' ? raw[i] : null;
  return fixed;
}

export interface RelicSummary {
  stats: RelicStats;
  effects: import('../data/relics').RelicEffect[];
  setActive: string[];
  parts: string[];
  slotFilled: number;
}

export function relicSummary(loadout: (string | null)[]): RelicSummary {
  const stats: RelicStats = {};
  const effects: import('../data/relics').RelicEffect[] = [];
  const parts = loadout.filter((x): x is string => !!x);
  for (const id of parts) {
    const relic = RELIC_BY_ID[id];
    if (!relic) continue;
    for (const [k, v] of Object.entries(relic.stats)) {
      const key = k as keyof RelicStats;
      stats[key] = (stats[key] ?? 0) + (v as number);
    }
    effects.push(...relic.effects);
  }
  const set = setBonusTotals(parts);
  for (const [k, v] of Object.entries(set.stats)) {
    const key = k as keyof RelicStats;
    stats[key] = (stats[key] ?? 0) + (v as number);
  }
  effects.push(...set.effects);
  return { stats, effects, setActive: set.active, parts, slotFilled: parts.length };
}

export type EffectKind = import('../data/relics').RelicEffectKind;

export interface EffectTotals {
  dmgReduce: number;
  lifesteal: number;
  healBoost: number;
  shieldStart: number;
  firstStrike: number;
  bossDamage: number;
  ultimateBoost: number;
  counter: number;
  cooldownCut: number;
  execute: number;
  cleanse: number;
  resolveGain: number;
  reviveOnce: number;
  regen: number;
  statusHit: number;
}

const emptyEffects = (): EffectTotals => ({
  dmgReduce: 0, lifesteal: 0, healBoost: 0, shieldStart: 0, firstStrike: 0, bossDamage: 0,
  ultimateBoost: 0, counter: 0, cooldownCut: 0, execute: 0, cleanse: 0, resolveGain: 0,
  reviveOnce: 0, regen: 0, statusHit: 0,
});

export interface Synergy {
  id: string;
  name: string;
  desc: string;
  mods: StatMod[];
}

export interface CombatProfile {
  charId: number;
  stats: {
    hp: number; atk: number; def: number; spd: number; crit: number; critDmg: number;
    acc: number; eva: number; effHit: number; effRes: number;
  };
  effects: EffectTotals;
  mods: StatMod[];
  sets: string[];
  synergies: Synergy[];
  teamAuras: { name: string; desc: string; mods: StatMod[] }[];
  power: number;
  relics: RelicSummary;
}

const MIXED_SYNERGIES: { a: Character['attribute']; b: Character['attribute']; id: string; name: string; mods: StatMod[]; desc: string }[] = [
  { a: '불', b: '바람', id: 'syn_firestorm', name: '화염폭풍', mods: [{ stat: 'atk', pct: 8 }], desc: '불+바람 — 공격력 +8%' },
  { a: '물', b: '번개', id: 'syn_thunder', name: '전류 폭발', mods: [{ stat: 'spd', pct: 8 }], desc: '물+번개 — 행동 속도 +8%' },
  { a: '자연', b: '대지', id: 'syn_earthlife', name: '대지의 생명', mods: [{ stat: 'hp', pct: 8 }], desc: '자연+대지 — 최대 체력 +8%' },
  { a: '빛', b: '어둠', id: 'syn_eclipse', name: '일식', mods: [{ stat: 'effHit', pct: 8 }, { stat: 'effRes', pct: 8 }], desc: '빛+어둠 — 상태이상 적중·저항 +8' },
  { a: '물', b: '바람', id: 'syn_blizzard', name: '빙설폭풍', mods: [{ stat: 'def', pct: 6 }, { stat: 'effRes', pct: 6 }], desc: '물+바람 — 방어 +6%, 저항 +6' },
  { a: '불', b: '대지', id: 'syn_rootfire', name: '불의 뿌리', mods: [{ stat: 'def', pct: 6 }], desc: '불+대지 — 방어 +6%' },
  { a: '번개', b: '바람', id: 'syn_gale', name: '폭풍의 눈', mods: [{ stat: 'spd', pct: 6 }], desc: '번개+바람 — 행동 속도 +6%' },
  { a: '자연', b: '물', id: 'syn_dew', name: '이슬의 노래', mods: [{ stat: 'healBoost', pct: 8 }], desc: '자연+물 — 회복 효과 +8%' },
  { a: '어둠', b: '공허', id: 'syn_abyss', name: '심연의 계약', mods: [{ stat: 'atk', pct: 6 }], desc: '어둠+공허 — 공격력 +6%' },
  { a: '빛', b: '공허', id: 'syn_voidlight', name: '공허빛', mods: [{ stat: 'atk', pct: 4 }, { stat: 'def', pct: 4 }], desc: '빛+공허 — 공격·방어 +4%' },
];

/** 동일 속성·혼합 속성·종족·직업·전열/후열 시너지 (V6.0 제18장 단순화) */
export function synergiesFor(party: Character[]): Synergy[] {
  const out: Synergy[] = [];
  if (party.length === 0) return out;
  const attrs = party.map((c) => c.attribute);
  const counts = new Map<string, number>();
  for (const a of attrs) counts.set(a, (counts.get(a) ?? 0) + 1);

  // 동일 속성
  for (const [attr, n] of counts) {
    if (n >= 2) out.push({ id: `syn_same_${attr}_2`, name: `${attr} 결속`, desc: `${attr} 속성 2인 — 공격·방어 +4%`, mods: [{ stat: 'atk', pct: 4 }, { stat: 'def', pct: 4 }] });
    if (n >= 3) out.push({ id: `syn_same_${attr}_3`, name: `${attr} 군단`, desc: `${attr} 속성 3인 — 공격·방어 +6%, 체력 +4%`, mods: [{ stat: 'atk', pct: 6 }, { stat: 'def', pct: 6 }, { stat: 'hp', pct: 4 }] });
    if (n >= 5) out.push({ id: `syn_same_${attr}_5`, name: `${attr} 대군단`, desc: `${attr} 속성 5인 — 공격·방어 +10%, 체력 +8%`, mods: [{ stat: 'atk', pct: 10 }, { stat: 'def', pct: 10 }, { stat: 'hp', pct: 8 }] });
  }
  // 혼합 속성
  for (const m of MIXED_SYNERGIES) {
    if (attrs.includes(m.a) && attrs.includes(m.b)) out.push({ id: m.id, name: m.name, desc: m.desc, mods: m.mods });
  }
  // 종족
  const raceCount = (race: string) => party.filter((c) => c.race === race).length;
  if (raceCount('야수') >= 2) out.push({ id: 'syn_beast', name: '야수의 무리', desc: '야수 2인 — 공격력 +4%', mods: [{ stat: 'atk', pct: 4 }] });
  if (raceCount('정령') >= 2) out.push({ id: 'syn_spirit', name: '정령의 공명', desc: '정령 2인 — 상태이상 저항 +5', mods: [{ stat: 'effRes', pct: 5 }] });
  if (raceCount('용족') >= 2) out.push({ id: 'syn_dragon', name: '용족의 위엄', desc: '용족 2인 — 공격력 +5%', mods: [{ stat: 'atk', pct: 5 }] });
  if (raceCount('언데드') >= 2) out.push({ id: 'syn_undead', name: '언데드의 맹세', desc: '언데드 2인 — 저항 +6', mods: [{ stat: 'effRes', pct: 6 }] });
  if (raceCount('인간') >= 3) out.push({ id: 'syn_human', name: '인간의 결의', desc: '인간 3인 — 방어 +4%', mods: [{ stat: 'def', pct: 4 }] });
  if (raceCount('초월체') >= 2) out.push({ id: 'syn_transcend', name: '초월의 잔향', desc: '초월체 2인 — 공격력 +4%', mods: [{ stat: 'atk', pct: 4 }] });
  // 역할
  if (party.some((c) => c.roleKey === 'tank')) out.push({ id: 'syn_tank', name: '전열의 방벽', desc: '수호 1인 — 방어 +5%', mods: [{ stat: 'def', pct: 5 }] });
  if (party.some((c) => c.roleKey === 'support')) out.push({ id: 'syn_support', name: '회복의 손길', desc: '지원 1인 — 회복 효과 +8%', mods: [{ stat: 'healBoost', pct: 8 }] });
  if (party.some((c) => c.roleKey === 'control')) out.push({ id: 'syn_control', name: '봉인의 시선', desc: '제어 1인 — 상태이상 적중 +5', mods: [{ stat: 'effHit', pct: 5 }] });
  if (party.filter((c) => c.position === '전열').length >= 2) out.push({ id: 'syn_front', name: '전열 고정', desc: '전열 2인 — 방어 +3%', mods: [{ stat: 'def', pct: 3 }] });
  if (party.filter((c) => c.position === '후열').length >= 2) out.push({ id: 'syn_back', name: '후열 지원', desc: '후열 2인 — 공격력 +3%', mods: [{ stat: 'atk', pct: 3 }] });
  return out;
}

export function partyChars(state: SaveData, size?: number): Character[] {
  const ids = (state.party ?? []).slice(0, size ?? 5);
  return ids.map((id) => CHARACTER_BY_ID[id]).filter((c): c is Character => !!c && ownedCount(state, c.id) > 0);
}

function auraApplies(owner: Character, target: Character, scope: string, role?: string, attribute?: string): boolean {
  if (role && !target.role.includes(role)) return false;
  if (attribute && target.attribute !== attribute) return false;
  if (scope === 'front') return target.position === '전열';
  if (scope === 'back') return target.position === '후열';
  return true;
}

export interface PartyContext {
  party: Character[];
  synergies: Synergy[];
  teamAuras: { ownerId: number; name: string; desc: string; scope: string; role?: string; attribute?: string; mods: StatMod[] }[];
}

export function partyContext(state: SaveData, size?: number): PartyContext {
  const party = partyChars(state, size);
  const teamAuras: PartyContext['teamAuras'] = [];
  for (const owner of party) {
    const stars = state.cards[String(owner.id)]?.stars ?? 0;
    const compiled = compileCharacter(owner, stars);
    for (const team of compiled.team) {
      if (!team.aura) continue;
      teamAuras.push({ ownerId: owner.id, name: team.name, desc: team.desc, scope: team.aura.scope, role: team.aura.role, attribute: team.aura.attribute, mods: team.aura.mods });
    }
  }
  return { party, synergies: synergiesFor(party), teamAuras };
}

export function effectTotals(effects: import('../data/relics').RelicEffect[]): EffectTotals {
  const out = emptyEffects();
  for (const e of effects) out[e.kind] = (out[e.kind] ?? 0) + e.value;
  return out;
}

/** 캐릭터 1인의 전투 프로필 — 각성·컬렉션·유물·세트·군단 시너지·팀 기여를 모두 합산한다. */
export function combatProfile(state: SaveData, charId: number, context?: PartyContext): CombatProfile {
  const ch = CHARACTER_BY_ID[charId];
  if (!ch) throw new Error(`unknown character ${charId}`);
  const stars = state.cards[String(charId)]?.stars ?? 0;
  const loadout = loadoutOf(state, charId);
  const relics = relicSummary(loadout);
  const coll = bonusTotals(state);
  const awaken = AWAKEN_STAT_PCT[Math.min(5, stars)] / 100;
  const ctx = context ?? partyContext(state);

  const mods: StatMod[] = [];
  const sets = [...relics.setActive];
  const synergies: Synergy[] = [];
  const teamAuras: CombatProfile['teamAuras'] = [];

  // 유물 기본 능력치(%)은 별도로 적용
  const r = relics.stats;
  let hp = ch.stats.hp * (1 + awaken + coll.stats.hp / 100 + (r.hpPct ?? 0) / 100);
  let atk = ch.stats.atk * (1 + awaken + coll.stats.atk / 100 + (r.atkPct ?? 0) / 100);
  let def = ch.stats.def * (1 + awaken + coll.stats.def / 100 + (r.defPct ?? 0) / 100);
  let spd = ch.stats.spd * (1 + awaken + coll.stats.spd / 100 + (r.spdPct ?? 0) / 100);
  let crit = ch.stats.crit + coll.stats.crit + (r.crit ?? 0);
  let critDmg = ch.stats.crit_dmg + (r.critDmg ?? 0);
  let acc = ch.stats.acc + (r.acc ?? 0);
  let eva = ch.stats.eva + coll.stats.eva + (r.eva ?? 0);
  let effHit = ch.stats.eff_hit + (r.effHit ?? 0);
  let effRes = ch.stats.eff_res + coll.stats.eff_res + (r.effRes ?? 0);
  let healBoost = r.healBoost ?? 0;

  // 군단 시너지 — 이 캐릭터가 편성에 포함된 경우에만
  if (ctx.party.some((c) => c.id === charId)) {
    for (const syn of ctx.synergies) {
      synergies.push(syn);
      mods.push(...syn.mods);
    }
    for (const aura of ctx.teamAuras) {
      const owner = CHARACTER_BY_ID[aura.ownerId];
      if (!owner) continue;
      if (!auraApplies(owner, ch, aura.scope, aura.role, aura.attribute)) continue;
      teamAuras.push({ name: aura.name, desc: aura.desc, mods: aura.mods });
      mods.push(...aura.mods);
    }
  }

  // 시너지·팀 기여·유물 퍼센트를 합산(상한 +60%)
  const sumPct = (stat: BuffStat): number => {
    const total = mods.filter((m) => m.stat === stat).reduce((a, b) => a + b.pct, 0);
    return Math.max(-60, Math.min(60, total));
  };
  hp *= 1 + sumPct('hp') / 100;
  atk *= 1 + sumPct('atk') / 100;
  def *= 1 + sumPct('def') / 100;
  spd *= 1 + sumPct('spd') / 100;
  crit += sumPct('crit');
  critDmg += sumPct('critDmg');
  acc += sumPct('acc');
  eva += sumPct('eva');
  effHit += sumPct('effHit');
  effRes += sumPct('effRes');
  healBoost += sumPct('healBoost');

  const stats = {
    hp: Math.round(hp), atk: Math.round(atk), def: Math.round(def),
    spd: Math.round(spd * 10) / 10, crit: Math.round(crit * 10) / 10,
    critDmg: Math.round(critDmg * 10) / 10, acc: Math.round(acc * 10) / 10,
    eva: Math.round(eva * 10) / 10, effHit: Math.round(effHit * 10) / 10,
    effRes: Math.round(effRes * 10) / 10,
  };
  const effects = effectTotals(relics.effects);
  effects.healBoost += healBoost;
  const power = Math.round(powerFromStats(stats, effects));
  return { charId, stats, effects, mods, sets, synergies, teamAuras, power, relics };
}

/** 전투력 = 능력치 가중합 + 유물 고유 효과 가중치 (V6.2 제26장 참고 비중) */
export function powerFromStats(stats: { hp: number; atk: number; def: number; spd: number; crit: number; critDmg: number; acc: number; eva: number; effHit: number; effRes: number }, effects?: EffectTotals): number {
  const e = effects ?? emptyEffects();
  const base =
    stats.hp * 0.10 + stats.atk * 3.5 + stats.def * 2.5 + stats.spd * 2.0 +
    stats.crit * 3.0 + stats.critDmg * 0.8 + stats.acc * 0.5 + stats.eva * 1.0 +
    stats.effHit * 0.8 + stats.effRes * 1.0;
  const effectScore =
    e.dmgReduce * 6 + e.lifesteal * 5 + e.healBoost * 3 + e.shieldStart * 4 + e.firstStrike * 3 +
    e.bossDamage * 4 + e.ultimateBoost * 3 + e.counter * 3 + e.cooldownCut * 40 + e.execute * 4 +
    e.cleanse * 30 + e.resolveGain * 2 + e.reviveOnce * 8 + e.regen * 6 + e.statusHit * 4;
  return base * (1 + Math.min(0.5, effectScore / 400));
}

/** 군단 전체 전투력 — 3대3은 앞 3인만 계산한다. */
export function partyPower(state: SaveData, size?: number): number {
  const n = size ?? state.battleSize ?? 3;
  const ctx = partyContext(state, n);
  return ctx.party.reduce((sum, ch) => sum + combatProfile(state, ch.id, ctx).power, 0);
}

export function characterPower(state: SaveData, charId: number): number {
  return combatProfile(state, charId).power;
}

/** 유물 장착 전후 비교 — 같은 위치에 다른 유물을 넣었을 때의 전투력 차이 */
export function compareRelic(state: SaveData, charId: number, slot: number, relicId: string | null): { before: number; after: number; delta: number } {
  const before = combatProfile(state, charId).power;
  const slots = loadoutOf(state, charId);
  const next = [...slots];
  next[slot] = relicId;
  const probe: SaveData = {
    ...state,
    relicLoadouts: { ...state.relicLoadouts, [String(charId)]: next },
  };
  const after = combatProfile(probe, charId).power;
  return { before, after, delta: after - before };
}

/** 편성 화면에서 보여 줄 활성 효과 요약 */
export function partyEffectSummary(state: SaveData, size?: number): { label: string; value: string; kind: 'synergy' | 'aura' | 'set' }[] {
  const ctx = partyContext(state, size);
  const out: { label: string; value: string; kind: 'synergy' | 'aura' | 'set' }[] = [];
  for (const s of ctx.synergies) out.push({ label: s.name, value: s.desc, kind: 'synergy' });
  for (const a of ctx.teamAuras) {
    out.push({ label: a.name, value: a.desc, kind: 'aura' });
  }
  for (const ch of ctx.party) {
    const profile = combatProfile(state, ch.id, ctx);
    for (const set of profile.sets) out.push({ label: `${ch.name} · ${set}`, value: '유물 세트 효과', kind: 'set' });
  }
  return out;
}

export const RELIC_SLOT_LIST = RELIC_SLOTS;
export const ALL_CHARACTERS = CHARACTERS;
export const GRADE_CAP = COLLECTION_CAP;

export type { Grade, Character };
