// 무명록 V6.0 — 영구 저장(localStorage) + 무결성 검증·해시·복구 (제30장)
import { createInitialState } from './game';
import { SCHEMA_VERSION, type SaveData } from './types';

export const SAVE_KEY = 'mumyeongnok.v6.save';
export const BACKUP_KEY = 'mumyeongnok.v6.save.backup';
export const DEV_KEY = 'mumyeongnok.v6.dev';
const SALT = 'mumyeongnok|v6|2026-11-29|봉합사';

export type LoadStatus = 'fresh' | 'ok' | 'recovered' | 'corrupt';

/** FNV-1a 32bit + 길이 — 의도하지 않은 수정/부분 손실을 감지한다. */
export function hashPayload(payload: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < payload.length; i++) {
    h ^= payload.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  const h2 = Math.imul(h ^ (payload.length + 0x9e3779b9), 0x85ebca6b) >>> 0;
  return `${(h >>> 0).toString(16).padStart(8, '0')}${h2.toString(16).padStart(8, '0')}`;
}

interface Envelope {
  v: number;
  hash: string;
  payload: string;
  savedAt: number;
}

function storage(): Storage | null {
  try {
    if (typeof localStorage === 'undefined') return null;
    return localStorage;
  } catch {
    return null;
  }
}

export function serialize(state: SaveData): string {
  return JSON.stringify(state);
}

export function saveGame(state: SaveData): boolean {
  const ls = storage();
  if (!ls) return false;
  const payload = serialize(state);
  const env: Envelope = { v: SCHEMA_VERSION, hash: hashPayload(payload + SALT), payload, savedAt: Date.now() };
  try {
    const prev = ls.getItem(SAVE_KEY);
    if (prev) ls.setItem(BACKUP_KEY, prev);
    ls.setItem(SAVE_KEY, JSON.stringify(env));
    return true;
  } catch {
    return false;
  }
}

function readEnvelope(raw: string | null): { ok: boolean; state?: SaveData } {
  if (!raw) return { ok: false };
  try {
    const env = JSON.parse(raw) as Envelope;
    if (!env || typeof env.payload !== 'string' || typeof env.hash !== 'string') return { ok: false };
    if (hashPayload(env.payload + SALT) !== env.hash) return { ok: false };
    const data = JSON.parse(env.payload) as SaveData;
    return { ok: true, state: migrate(data) };
  } catch {
    return { ok: false };
  }
}

/** 캐릭터별 6슬롯 장착을 항상 6칸으로 보정한다. */
function normalizeLoadouts(raw: Record<string, (string | null)[]> | undefined): Record<string, (string | null)[]> {
  const out: Record<string, (string | null)[]> = {};
  for (const [charId, slots] of Object.entries(raw ?? {})) {
    if (!Array.isArray(slots)) continue;
    const fixed: (string | null)[] = [null, null, null, null, null, null];
    for (let i = 0; i < 6; i++) fixed[i] = typeof slots[i] === 'string' ? slots[i] : null;
    out[charId] = fixed;
  }
  return out;
}

export function migrate(data: SaveData): SaveData {
  const base = createInitialState(data.createdAt ?? Date.now(), data.seed ?? 20261129);
  const merged: SaveData = {
    ...base,
    ...data,
    account: { ...base.account, ...(data.account ?? {}) },
    currencies: { ...base.currencies, ...(data.currencies ?? {}) },
    pity: { ...base.pity, ...(data.pity ?? {}) },
    collection: { ...base.collection, ...(data.collection ?? {}) },
    logs: { ...base.logs, ...(data.logs ?? {}) },
    counters: { ...base.counters, ...(data.counters ?? {}) },
    daily: { ...base.daily, ...(data.daily ?? {}) },
    settings: { ...base.settings, ...(data.settings ?? {}) },
    // V6.2 예약 구조: 없던 저장본도 항상 6슬롯·빈 인벤토리를 갖도록 보정
    relicSlots: Array.isArray(data.relicSlots) && data.relicSlots.length === 6 ? data.relicSlots : [null, null, null, null, null, null],
    relicInventory: data.relicInventory ?? {},
    materialInventory: data.materialInventory ?? {},
    relicCodex: Array.isArray(data.relicCodex) ? data.relicCodex : [],
    relicLoadouts: normalizeLoadouts(data.relicLoadouts),
    party: Array.isArray(data.party) ? data.party.filter((id) => Number.isFinite(id)).slice(0, 5) : [],
    battleSize: data.battleSize === 5 ? 5 : 3,
    monsterCodex: data.monsterCodex ?? {},
    fieldProgress: {
      hunts: data.fieldProgress?.hunts ?? {},
      eliteKills: data.fieldProgress?.eliteKills ?? 0,
      bossKills: data.fieldProgress?.bossKills ?? 0,
      bossBestRounds: data.fieldProgress?.bossBestRounds ?? null,
      lastBossAt: data.fieldProgress?.lastBossAt ?? null,
      chestsOpened: data.fieldProgress?.chestsOpened ?? 0,
      gathers: data.fieldProgress?.gathers ?? {},
      exploredClaimed: Array.isArray(data.fieldProgress?.exploredClaimed) ? data.fieldProgress.exploredClaimed : [],
      hiddenFound: data.fieldProgress?.hiddenFound ?? false,
    },
    battleStats: {
      battles: data.battleStats?.battles ?? 0,
      wins: data.battleStats?.wins ?? 0,
      defeats: data.battleStats?.defeats ?? 0,
    },
    fieldState: {
      regions: data.fieldState?.regions ?? {},
      gatherCooldowns: data.fieldState?.gatherCooldowns ?? {},
      spawnCooldowns: data.fieldState?.spawnCooldowns ?? {},
    },
    schema: SCHEMA_VERSION,
  };
  merged.cards = data.cards ?? {};
  return merged;
}

export function loadGame(): { state: SaveData; status: LoadStatus } {
  const ls = storage();
  if (!ls) return { state: createInitialState(), status: 'fresh' };
  const main = readEnvelope(ls.getItem(SAVE_KEY));
  if (main.ok && main.state) return { state: main.state, status: 'ok' };
  const backup = readEnvelope(ls.getItem(BACKUP_KEY));
  if (backup.ok && backup.state) return { state: backup.state, status: 'recovered' };
  const anyRaw = ls.getItem(SAVE_KEY) || ls.getItem(BACKUP_KEY);
  return { state: createInitialState(), status: anyRaw ? 'corrupt' : 'fresh' };
}

export function wipeSave(): void {
  const ls = storage();
  if (!ls) return;
  ls.removeItem(SAVE_KEY);
  ls.removeItem(BACKUP_KEY);
}

export function isDevMode(): boolean {
  try {
    if (typeof window !== 'undefined') {
      const q = new URLSearchParams(window.location.search);
      if (q.get('dev') === '1') return true;
    }
    return storage()?.getItem(DEV_KEY) === '1';
  } catch {
    return false;
  }
}

export function setDevMode(on: boolean): void {
  const ls = storage();
  if (!ls) return;
  if (on) ls.setItem(DEV_KEY, '1');
  else ls.removeItem(DEV_KEY);
}
