// 무명록 — 상태이상 정의 (V6.0 제21장 / V6.2 제13장)
// 모든 상태이상은 발동 확률·지속 턴·중첩 상한을 가지며, 행동 불가 상태는 2회 연속 후 1턴 면역을 받는다.
export type StatusKind =
  | 'burn' | 'poison' | 'bleed' | 'shock' | 'slow' | 'defDown' | 'accDown'
  | 'stun' | 'freeze' | 'fear' | 'bind'
  | 'mark' | 'curse' | 'rift' | 'healBlock' | 'silence';

export interface StatusMeta {
  kind: StatusKind;
  name: string;
  glyph: string;
  /** 행동 불가 계열 */
  control: boolean;
  /** 해로운 효과 */
  debuff: boolean;
  maxStacks: number;
  desc: string;
}

export const STATUS_META: Record<StatusKind, StatusMeta> = {
  burn: { kind: 'burn', name: '화상', glyph: '🔥', control: false, debuff: true, maxStacks: 3, desc: '라운드마다 공격력 30% 피해' },
  poison: { kind: 'poison', name: '중독', glyph: '☠', control: false, debuff: true, maxStacks: 5, desc: '라운드마다 최대 체력 2% 피해' },
  bleed: { kind: 'bleed', name: '출혈', glyph: '🩸', control: false, debuff: true, maxStacks: 3, desc: '라운드마다 공격력 25% 피해' },
  shock: { kind: 'shock', name: '감전', glyph: '⚡', control: false, debuff: true, maxStacks: 3, desc: '중첩당 받는 피해 +8%' },
  slow: { kind: 'slow', name: '둔화', glyph: '🐌', control: false, debuff: true, maxStacks: 1, desc: '행동 속도 -15%' },
  defDown: { kind: 'defDown', name: '방어 감소', glyph: '▽', control: false, debuff: true, maxStacks: 2, desc: '중첩당 방어 -10%' },
  accDown: { kind: 'accDown', name: '명중 감소', glyph: '◎', control: false, debuff: true, maxStacks: 2, desc: '중첩당 명중 -10%' },
  stun: { kind: 'stun', name: '기절', glyph: '✕', control: true, debuff: true, maxStacks: 1, desc: '지속 턴 동안 행동 불가' },
  freeze: { kind: 'freeze', name: '빙결', glyph: '❄', control: true, debuff: true, maxStacks: 1, desc: '지속 턴 동안 행동 불가' },
  fear: { kind: 'fear', name: '공포', glyph: '！', control: true, debuff: true, maxStacks: 1, desc: '지속 턴 동안 행동 불가' },
  bind: { kind: 'bind', name: '속박', glyph: '⛓', control: true, debuff: true, maxStacks: 1, desc: '지속 턴 동안 행동 불가' },
  mark: { kind: 'mark', name: '표식', glyph: '◉', control: false, debuff: true, maxStacks: 3, desc: '중첩당 받는 피해 +10%' },
  curse: { kind: 'curse', name: '저주', glyph: '☾', control: false, debuff: true, maxStacks: 1, desc: '받는 회복 -50%' },
  rift: { kind: 'rift', name: '균열', glyph: '⌁', control: false, debuff: true, maxStacks: 2, desc: '중첩당 보호막 -30%' },
  healBlock: { kind: 'healBlock', name: '회복 봉인', glyph: '⊘', control: false, debuff: true, maxStacks: 1, desc: '회복 불가' },
  silence: { kind: 'silence', name: '봉인', glyph: '✖', control: false, debuff: true, maxStacks: 1, desc: '액티브·궁극기 사용 불가' },
};

export const STATUS_KINDS = Object.keys(STATUS_META) as StatusKind[];

export const CONTROL_KINDS: StatusKind[] = STATUS_KINDS.filter((k) => STATUS_META[k].control);

/** 설명문에서 상태이상을 찾기 위한 키워드 (긴 이름 우선) */
export const STATUS_KEYWORDS: { word: string; kind: StatusKind }[] = [
  { word: '회복 봉인', kind: 'healBlock' },
  { word: '방어 감소', kind: 'defDown' },
  { word: '방어감소', kind: 'defDown' },
  { word: '명중 감소', kind: 'accDown' },
  { word: '명중감소', kind: 'accDown' },
  { word: '화상', kind: 'burn' },
  { word: '출혈', kind: 'bleed' },
  { word: '중독', kind: 'poison' },
  { word: '감전', kind: 'shock' },
  { word: '둔화', kind: 'slow' },
  { word: '기절', kind: 'stun' },
  { word: '빙결', kind: 'freeze' },
  { word: '공포', kind: 'fear' },
  { word: '속박', kind: 'bind' },
  { word: '표식', kind: 'mark' },
  { word: '저주', kind: 'curse' },
  { word: '균열', kind: 'rift' },
  { word: '봉인', kind: 'silence' },
];

/** 상태이상 정화(회수) — 회복 계열 스킬이 지우는 대상 */
export const CLEANSABLE: StatusKind[] = ['burn', 'poison', 'bleed', 'shock', 'slow', 'defDown', 'accDown', 'mark', 'curse', 'rift', 'stun', 'freeze', 'fear', 'bind', 'healBlock', 'silence'];
