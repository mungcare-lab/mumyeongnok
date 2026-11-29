// 무명록 — 272개 스킬 텍스트 → 전투 효과 컴파일러
// 캐릭터별로 손으로 튜닝하지 않고, 구조화 필드(coef·target·status·condition)와 설명문 키워드로
// 기본/액티브/궁극기/패시브/팀 기여 효과를 기계적으로 해석한다. 해석 불가능한 문구는 기본값으로 두고
// 테스트에서 커버리지를 측정한다(과장 보고 금지).
import type { Character, Skill, SkillKind } from '../data/characters';
import { AWAKEN_STAT_PCT } from '../data/config';
import { STATUS_KEYWORDS, STATUS_META, type StatusKind } from './status';

export type BuffStat =
  | 'atk' | 'def' | 'hp' | 'spd' | 'crit' | 'critDmg' | 'acc' | 'eva'
  | 'effHit' | 'effRes' | 'dmgReduce' | 'healBoost'
  | 'goldRate' | 'expRate' | 'dotBoost' | 'regen' | 'resolveGain';

export interface StatMod {
  stat: BuffStat;
  pct: number;
  turns?: number;
}

export interface SkillTargetSpec {
  side: 'enemy' | 'ally' | 'self';
  count: number;          // 99 = 전체
  row: 'front' | 'back' | 'any';
  lowest?: boolean;
  marked?: boolean;
  dead?: boolean;
  race?: string;
  attribute?: string;
  role?: string;
}

export interface AppliedStatus {
  kind: StatusKind;
  chance: number;   // 0~1
  duration: number; // 턴
  stacks: number;
}

export type TriggerType =
  | 'always' | 'hpBelow' | 'hpAbove' | 'onHit' | 'allyDead' | 'markedEnemy'
  | 'enemyLow' | 'enemyBurning' | 'enemyPoisoned' | 'enemyShocked' | 'allyHurt' | 'onKill';

export interface SkillCondition {
  trigger: TriggerType;
  value?: number;
  text: string;
}

export interface CombatSkill {
  id: string;
  charId: number;
  kind: SkillKind;
  name: string;
  desc: string;
  powerPct: number;
  damageType: 'atk' | 'maxHp' | 'missingHp' | 'none';
  hits: number;
  healPct: number;
  shieldPct: number;
  revivePct: number;
  cleanse: number;
  cooldown: number;      // 0 = 없음
  ultimate: boolean;
  target: SkillTargetSpec;
  statuses: AppliedStatus[];
  buffs: StatMod[];
  condition: SkillCondition | null;
  /** 패시브 전용 — 발동 시 적용 */
  passive?: { trigger: SkillCondition; mods: StatMod[]; immunity?: number; reviveOnce?: boolean; cleansePerRound?: number; regenPct?: number; statusImmune?: StatusKind; dotBoost?: number; scaling?: { per: 'mark' | 'enemyCount' | 'allyDead'; stat: BuffStat; pct: number } };
  /** 팀 기여 — 편성 시 적용되는 오라 */
  aura?: { scope: 'all' | 'front' | 'back'; role?: string; attribute?: string; mods: StatMod[] };
  /** 해석하지 못한 특수 문구(테스트·보고용) */
  unparsed: boolean;
}

const pctOf = (s: string): number | null => {
  const m = s.match(/(\d+(?:\.\d+)?)\s*%/);
  return m ? Number(m[1]) : null;
};

const allPcts = (s: string): number[] => {
  const out: number[] = [];
  const re = /(\d+(?:\.\d+)?)\s*%/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(s))) out.push(Number(m[1]));
  return out;
};

const BUFF_STAT_MAP: { word: string; stat: BuffStat }[] = [
  { word: '받는 피해', stat: 'dmgReduce' },
  { word: '피해 감소', stat: 'dmgReduce' },
  { word: '받는 치유', stat: 'healBoost' },
  { word: '회복 효과', stat: 'healBoost' },
  { word: '회복량', stat: 'healBoost' },
  { word: '치명타 피해', stat: 'critDmg' },
  { word: '치명타 확률', stat: 'crit' },
  { word: '치명타', stat: 'crit' },
  { word: '최대 체력', stat: 'hp' },
  { word: '공격력', stat: 'atk' },
  { word: '방어력', stat: 'def' },
  { word: '행동 속도', stat: 'spd' },
  { word: '속도', stat: 'spd' },
  { word: '상태이상 저항', stat: 'effRes' },
  { word: '저항', stat: 'effRes' },
  { word: '상태이상 적중', stat: 'effHit' },
  { word: '명중', stat: 'acc' },
  { word: '회피', stat: 'eva' },
  { word: '방어', stat: 'def' },
  { word: '체력', stat: 'hp' },
  { word: '경험치', stat: 'expRate' },
  { word: '골드', stat: 'goldRate' },
  { word: '중독 피해', stat: 'dotBoost' },
  { word: '화상 피해', stat: 'dotBoost' },
];

/** `공격력 +15%` 처럼 부호가 명시된 수치만 버프로 읽는다(조건문의 `체력 50% 이하`와 구분). */
export function parseStatMods(text: string): StatMod[] {
  const out: StatMod[] = [];
  const cleaned = text
    .replace(/체력\s*\d+%\s*(이하|이상)/g, ' ')
    .replace(/최대 체력\s*\d+%/g, ' ')
    .replace(/현재 체력\s*\d+%/g, ' ')
    .replace(/잃은 체력\s*\d+%/g, ' ');
  const re = /(받는 피해|피해 감소|받는 치유|회복 효과|회복량|치명타 피해|치명타 확률|치명타|최대 체력|공격력|방어력|행동 속도|상태이상 저항|상태이상 적중|속도|저항|명중|회피|방어|체력|중독 피해|화상 피해|경험치|골드)\s*(?:획득)?\s*([+\-]\s*\d+(?:\.\d+)?)\s*(%p|%)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(cleaned))) {
    const word = m[1];
    let raw = Number(m[2].replace(/\s/g, ''));
    const hit = BUFF_STAT_MAP.find((b) => word === b.word) ?? BUFF_STAT_MAP.find((b) => word.includes(b.word));
    if (!hit) continue;
    let stat = hit.stat;
    // 받는 피해 -20% / 피해 감소 +6% → dmgReduce +20 / +6 (양수 = 감소율)
    if (stat === 'dmgReduce') raw = Math.abs(raw);
    // 회복량 -30%는 음수 유지
    out.push({ stat, pct: raw, turns: 2 });
  }
  // 중복 제거(같은 단어가 두 번 잡히는 경우)
  const seen = new Set<string>();
  return out.filter((mod) => {
    const key = `${mod.stat}:${mod.pct}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function parseDuration(text: string, fallback = 2): number {
  const m = text.match(/(\d+)\s*턴/);
  return m ? Math.max(1, Math.min(5, Number(m[1]))) : fallback;
}

function parseStatuses(skill: Skill): AppliedStatus[] {
  if (skill.kind === 'passive' || skill.kind === 'team') return [];
  const text = `${skill.status} ${skill.desc} ${skill.name}`;
  const out: AppliedStatus[] = [];
  for (const { word, kind } of STATUS_KEYWORDS) {
    if (!text.includes(word)) continue;
    // '화상 적', '중독 적'처럼 조건으로만 언급된 경우는 제외
    const conditionOnly = new RegExp(`${word}\\s*적|${word}\\s*상태|${word}\\s*면역|${word}\\s*저항|${word}\\s*해제|${word}\\s*회수|${word}\\s*정화`).test(text);
    if (conditionOnly && !skill.status.includes(word)) continue;
    if (out.some((s) => s.kind === kind)) continue;
    const near = text.slice(Math.max(0, text.indexOf(word) - 10), text.indexOf(word) + 24);
    const chanceMatch = near.match(/(\d+)\s*%\s*(?:확률|로)/) ?? text.match(new RegExp(`${word}[^%]{0,12}(\\d+)\\s*%`));
    const chance = chanceMatch ? Math.max(0.2, Math.min(0.9, Number(chanceMatch[1]) / 100)) : 0.55;
    const stackMatch = near.match(/(\d+)\s*중첩/);
    const stacks = Math.min(STATUS_META[kind].maxStacks, stackMatch ? Number(stackMatch[1]) : 1);
    const duration = STATUS_META[kind].control ? 1 : parseDuration(near, 2);
    out.push({ kind, chance, duration, stacks });
  }
  return out;
}

function parseTarget(skill: Skill): SkillTargetSpec {
  const t = skill.target;
  const text = `${t} ${skill.desc}`;
  const support = skill.kind === 'passive' || skill.kind === 'team' || /아군|자신/.test(t) || /아군/.test(skill.desc);
  const countFrom = (fallback: number) => {
    const m = t.match(/(\d+)\s*인/);
    return m ? Math.max(1, Math.min(5, Number(m[1]))) : fallback;
  };

  if (/사망 아군/.test(t)) return { side: 'ally', count: 1, row: 'any', dead: true };
  if (/자신·아군/.test(t)) return { side: 'ally', count: 2, row: 'any' };
  if (/아군 전체/.test(t)) return { side: 'ally', count: 99, row: 'any' };
  if (/아군 전열/.test(t)) return { side: 'ally', count: countFrom(99), row: 'front' };
  if (/아군 후열/.test(t)) return { side: 'ally', count: countFrom(99), row: 'back' };
  if (/^아군/.test(t)) return { side: 'ally', count: countFrom(1), row: 'any' };
  if (/^자신$/.test(t)) return { side: 'self', count: 1, row: 'any' };

  if (/적 전체/.test(t)) return { side: 'enemy', count: 99, row: 'any' };
  if (/적 전열/.test(t)) return { side: 'enemy', count: countFrom(99), row: 'front' };
  if (/적 후열/.test(t)) return { side: 'enemy', count: countFrom(99), row: 'back' };
  if (/적 1인\s*\(최저 체력\)/.test(t)) return { side: 'enemy', count: 1, row: 'any', lowest: true };
  if (/적 \d인/.test(t)) return { side: 'enemy', count: countFrom(1), row: 'any' };
  if (/표식/.test(t)) return { side: 'enemy', count: countFrom(1), row: 'any', marked: true };
  if (/최저 체력/.test(t)) return { side: 'enemy', count: 1, row: 'any', lowest: true };
  if (/전열/.test(t)) return { side: 'enemy', count: countFrom(99), row: 'front' };
  if (/후열/.test(t)) return { side: 'enemy', count: countFrom(1), row: 'back' };
  if (/야수|수인|언데드|용족|정령/.test(t)) return { side: 'enemy', count: 1, row: 'any', race: t.match(/야수|수인|언데드|용족|정령/)![0] };
  if (/수호자|암살자|마법사|원거리/.test(t)) {
    const role = t.match(/수호자|암살자|마법사|원거리/)![0];
    const attribute = t.match(/(불|물|자연|번개|빛|어둠|대지|바람|공허) 속성/)?.[1];
    return { side: 'enemy', count: 1, row: 'any', role, attribute };
  }
  if (/(불|물|자연|번개|빛|어둠|대지|바람|공허) 속성/.test(t)) {
    return { side: 'enemy', count: 1, row: 'any', attribute: t.match(/(불|물|자연|번개|빛|어둠|대지|바람|공허) 속성/)![1] };
  }
  if (/중독|속박|균열/.test(t)) return { side: 'enemy', count: countFrom(99), row: 'any' };
  if (/적 1인/.test(t)) return { side: 'enemy', count: 1, row: 'any' };
  if (support) return { side: 'ally', count: 1, row: 'any' };
  void text;
  return { side: 'enemy', count: 1, row: 'front' };
}

function parsePower(skill: Skill): { powerPct: number; damageType: CombatSkill['damageType']; hits: number } {
  const coef = skill.coef.trim();
  if (!coef || coef === '—' || coef === '-') return { powerPct: 0, damageType: 'none', hits: 1 };
  const plain = coef.match(/^(\d+(?:\.\d+)?)\s*%$/);
  if (plain) {
    const power = Number(plain[1]);
    const off = /피해/.test(skill.desc) || skill.kind === 'basic' || skill.kind === 'active' || skill.kind === 'ultimate';
    if (power === 0 || !off) return { powerPct: 0, damageType: 'none', hits: 1 };
    const hitsMatch = skill.desc.match(/(\d+)\s*회\s*(?:타격|공격)/);
    const hits = hitsMatch ? Math.max(1, Math.min(4, Number(hitsMatch[1]))) : 1;
    return { powerPct: power, damageType: 'atk', hits };
  }
  // 특수 표기: 첫 수치를 계수로 쓰고, 체력 기반만 별도 처리
  const first = pctOf(coef) ?? 0;
  if (/최대 체력/.test(coef) && /피해/.test(skill.desc)) return { powerPct: first, damageType: 'maxHp', hits: 1 };
  if (/잃은 체력/.test(coef)) return { powerPct: first, damageType: 'missingHp', hits: 1 };
  if (/부활|회복/.test(coef)) return { powerPct: 0, damageType: 'none', hits: 1 };
  if (first > 0) return { powerPct: first, damageType: 'atk', hits: 1 };
  return { powerPct: 0, damageType: 'none', hits: 1 };
}

function parseHealShield(skill: Skill, target: SkillTargetSpec): { healPct: number; shieldPct: number; revivePct: number; cleanse: number } {
  const text = `${skill.coef} ${skill.desc}`;
  let healPct = 0;
  let shieldPct = 0;
  let revivePct = 0;
  let cleanse = 0;
  const allySide = target.side === 'ally' || target.side === 'self';
  if (allySide && /회복|재생/.test(text)) {
    const hm = text.match(/(?:회복|재생)[^%\d]{0,14}(\d+(?:\.\d+)?)\s*%/) ?? text.match(/(\d+(?:\.\d+)?)\s*%\s*(?:회복|재생)/);
    healPct = hm ? Math.min(40, Number(hm[1])) : 10;
  }
  if (/보호막/.test(text)) {
    const sm = text.match(/보호막[^%\d]{0,12}(\d+(?:\.\d+)?)\s*%/) ?? text.match(/(\d+(?:\.\d+)?)\s*%\s*보호막/);
    shieldPct = sm ? Math.min(40, Number(sm[1])) : 15;
  }
  if (/부활/.test(text)) {
    const rm = text.match(/부활\s*체력\s*(\d+)\s*%/);
    revivePct = rm ? Math.min(50, Number(rm[1])) : 25;
  }
  const cm = text.match(/상태이상\s*(\d+)\s*개\s*(?:회수|해제|정화)/);
  if (cm) cleanse = Math.min(3, Number(cm[1]));
  else if (/정화|해제|회수/.test(text) && /상태이상/.test(text)) cleanse = 1;
  return { healPct, shieldPct, revivePct, cleanse };
}

function parseCondition(skill: Skill): SkillCondition | null {
  const text = `${skill.condition} ${skill.desc}`;
  if (skill.kind === 'passive' || skill.kind === 'team') {
    if (/체력\s*(\d+)%\s*이하/.test(text)) return { trigger: 'hpBelow', value: Number(text.match(/체력\s*(\d+)%\s*이하/)![1]), text: skill.condition };
    if (/체력\s*(\d+)%\s*이상/.test(text)) return { trigger: 'hpAbove', value: Number(text.match(/체력\s*(\d+)%\s*이상/)![1]), text: skill.condition };
    if (/피격/.test(text)) return { trigger: 'onHit', text: skill.condition };
    if (/사망/.test(text)) return { trigger: 'allyDead', text: skill.condition };
    if (/표식/.test(text)) return { trigger: 'markedEnemy', text: skill.condition };
    if (/적.*체력.*낮|최저 체력/.test(text)) return { trigger: 'enemyLow', text: skill.condition };
    return { trigger: 'always', text: skill.condition };
  }
  if (/적 최저 체력|최저 체력.*이하/.test(text)) return { trigger: 'enemyLow', value: 30, text: skill.condition };
  if (/화상 적/.test(text)) return { trigger: 'enemyBurning', text: skill.condition };
  if (/중독 적/.test(text)) return { trigger: 'enemyPoisoned', text: skill.condition };
  if (/감전 적/.test(text)) return { trigger: 'enemyShocked', text: skill.condition };
  if (/표식 적/.test(text)) return { trigger: 'markedEnemy', text: skill.condition };
  if (/아군.*피격|피해를 받은 아군/.test(text)) return { trigger: 'allyHurt', text: skill.condition };
  return null;
}

function parseAuraScope(skill: Skill): 'all' | 'front' | 'back' {
  if (/전열/.test(skill.target) && !/전체/.test(skill.target)) return 'front';
  if (/후열/.test(skill.target) && !/전체/.test(skill.target)) return 'back';
  return 'all';
}

/** 설명문이 비어 있는 효과(수치 없는 서술)인지 판정 */
function hasAnyEffect(s: Omit<CombatSkill, 'unparsed'>): boolean {
  const p = s.passive;
  return s.powerPct > 0 || s.healPct > 0 || s.shieldPct > 0 || s.revivePct > 0 || s.cleanse > 0
    || s.statuses.length > 0 || s.buffs.length > 0 || (s.aura?.mods.length ?? 0) > 0
    || (p ? (p.mods.length > 0 || !!p.reviveOnce || !!p.statusImmune || (p.cleansePerRound ?? 0) > 0 || (p.regenPct ?? 0) > 0 || !!p.scaling) : false);
}

export function compileSkill(ch: Character, skill: Skill, index: number, stars = 0): CombatSkill {
  const target = parseTarget(skill);
  const { powerPct, damageType, hits } = parsePower(skill);
  const { healPct, shieldPct, revivePct, cleanse } = parseHealShield(skill, target);
  const statuses = parseStatuses(skill);
  let buffs = parseStatMods(skill.desc);
  const condition = parseCondition(skill);

  // 각성 2성: 액티브 계수 +15%, 쿨타임 -1 (원문 각성 설명과 일치)
  let power = powerPct;
  let cooldown = skill.cooldown ?? (skill.kind === 'active' ? 3 : 0);
  if (stars >= 2 && skill.kind === 'active') {
    power = Math.round(power * 1.15);
    cooldown = Math.max(1, cooldown - 1);
  }
  if (skill.kind === 'basic') cooldown = 0;
  if (skill.kind === 'ultimate') cooldown = 0;

  // 아군 대상 회복 스킬의 계수는 회복량이므로 피해 계수에서 제외
  let finalPower = power;
  if ((target.side === 'ally' || target.side === 'self') && healPct > 0) finalPower = 0;
  if (target.side === 'ally' && damageType !== 'none' && !/적/.test(skill.desc)) finalPower = 0;

  const base: Omit<CombatSkill, 'unparsed'> = {
    id: `${ch.id}-${index}`,
    charId: ch.id,
    kind: skill.kind,
    name: skill.name,
    desc: skill.desc,
    powerPct: finalPower,
    damageType: finalPower > 0 ? damageType : 'none',
    hits: finalPower > 0 ? hits : 1,
    healPct,
    shieldPct,
    revivePct,
    cleanse,
    cooldown,
    ultimate: skill.kind === 'ultimate',
    target,
    statuses: skill.kind === 'passive' || skill.kind === 'team' ? [] : statuses,
    buffs: skill.kind === 'passive' || skill.kind === 'team' ? [] : buffs,
    condition,
  };

  if (skill.kind === 'passive') {
    // 패시브: 상시 능력치는 battle 시작 시, 조건부는 조건 충족 시 적용
    let mods = parseStatMods(skill.desc).map((b) => ({ ...b, turns: 0 }));
    const regenMatch = skill.desc.match(/(?:매 턴|턴 시작 시|라운드마다)\s*(?:체력)?\s*(\d+(?:\.\d+)?)\s*%\s*회복/);
    if (regenMatch) mods.push({ stat: 'regen', pct: Number(regenMatch[1]), turns: 0 });
    const immunity = /저항\s*\+(\d+)/.test(skill.desc) ? Number((skill.desc.match(/저항\s*\+(\d+)/) ?? [])[1] ?? 0) : 0;
    const reviveOnce = /부활|1회\s*버티|사망\s*시\s*1회/.test(skill.desc);
    const cleansePerRound = /(?:매 턴|턴 시작|라운드마다)[^.]*상태이상\s*(\d+)?\s*개?\s*해제/.test(skill.desc) ? 1 : 0;
    let scaling: { per: 'mark' | 'enemyCount' | 'allyDead'; stat: BuffStat; pct: number } | undefined;
    const perMark = skill.desc.match(/표식 적\s*1인당\s*(치명타 확률|공격력|방어|속도)\s*\+(\d+)/);
    if (perMark) {
      const stat = BUFF_STAT_MAP.find((b) => perMark[1].includes(b.word))?.stat ?? 'atk';
      scaling = { per: 'mark', stat, pct: Number(perMark[2]) };
    }
    // '중독 피해 +N%'·'중독 면역'은 상태이상 전용 효과로 분리
    const dotMod = mods.find((m) => m.stat === 'dotBoost');
    const statusImmune = /중독 면역/.test(skill.desc) ? 'poison' : /화상 면역/.test(skill.desc) ? 'burn' : /감전 면역/.test(skill.desc) ? 'shock' : /빙결 면역/.test(skill.desc) ? 'freeze' : undefined;
    base.passive = {
      trigger: condition ?? { trigger: 'always', text: skill.condition },
      mods: mods.filter((m) => m.stat !== 'effRes' || m.pct > 0),
      immunity,
      reviveOnce,
      cleansePerRound,
      regenPct: regenMatch ? Number(regenMatch[1]) : undefined,
      scaling,
    };
    if (statusImmune) base.passive.statusImmune = statusImmune;
    if (dotMod) base.passive.dotBoost = dotMod.pct;
    if (/처치 시/.test(skill.desc) && /게이지/.test(skill.desc)) {
      base.passive.trigger = { trigger: 'onKill', text: skill.condition };
      const gm = skill.desc.match(/게이지\s*\+(\d+)/);
      base.passive.mods.push({ stat: 'resolveGain', pct: gm ? Number(gm[1]) : 10, turns: 0 });
    }
    base.buffs = [];
  }
  if (skill.kind === 'team') {
    let mods = parseStatMods(skill.desc);
    if (stars >= 4) mods = mods.map((m) => ({ ...m, pct: m.pct > 0 ? m.pct + 2 : m.pct }));
    const roleMatch = skill.target.match(/아군\s*(암살자|수호자|마법사|원거리|야수|수인|언데드|용족|정령|인간)/);
    const attrMatch = skill.target.match(/(불|물|자연|번개|빛|어둠|대지|바람|공허)\s*속성/);
    base.aura = {
      scope: parseAuraScope(skill),
      role: roleMatch && !['야수','수인','언데드','용족','정령','인간'].includes(roleMatch[1]) ? roleMatch[1] : undefined,
      attribute: attrMatch?.[1],
      mods,
    };
    base.buffs = [];
  }

  return { ...base, unparsed: !hasAnyEffect(base) };
}

export interface CompiledCharacter {
  charId: number;
  name: string;
  basic: CombatSkill;
  actives: CombatSkill[];
  ultimate: CombatSkill;
  passives: CombatSkill[];
  team: CombatSkill[];
  all: CombatSkill[];
  /** 각성 배율(%) */
  awakenPct: number;
}

export function compileCharacter(ch: Character, stars = 0): CompiledCharacter {
  const all = ch.skills.map((s, i) => compileSkill(ch, s, i, stars));
  const basic = all.find((s) => s.kind === 'basic') ?? all[0];
  const actives = all.filter((s) => s.kind === 'active');
  const ultimate = all.find((s) => s.kind === 'ultimate') ?? all[all.length - 1];
  const passives = all.filter((s) => s.kind === 'passive');
  const team = all.filter((s) => s.kind === 'team');
  return {
    charId: ch.id,
    name: ch.name,
    basic,
    actives,
    ultimate,
    passives,
    team,
    all,
    awakenPct: AWAKEN_STAT_PCT[Math.max(0, Math.min(5, stars))] ?? 0,
  };
}

/** 272개 스킬 전체 컴파일 — 테스트·검증용 */
export function compileAll(characters: Character[]): CombatSkill[] {
  return characters.flatMap((c) => c.skills.map((s, i) => compileSkill(c, s, i)));
}
