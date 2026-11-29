import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { GRADE_META_BY } from './data/config';
import { CHARACTER_BY_ID } from './data/characters';
import { loadGame, saveGame, type LoadStatus } from './engine/save';
import type { SaveData, ScreenId } from './engine/types';
import type { Result } from './engine/game';
import type { Encounter } from './engine/field';
import { canAuto } from './engine/combat';

export interface Toast {
  id: number;
  text: string;
  bad?: boolean;
}

export type ModalId = 'notice' | 'probability' | 'terms' | 'privacy' | 'login' | null;

export interface BattleSession {
  encounter: Encounter;
  auto: boolean;
  seed: number;
  startedAt: number;
}

interface Store {
  state: SaveData;
  status: LoadStatus;
  screen: ScreenId;
  detailId: number | null;
  toasts: Toast[];
  battleSession: BattleSession | null;
  autoHunt: boolean;
  focusHunt: string | null;
  modal: ModalId;
  fullscreen: boolean;
  go: (screen: ScreenId, detailId?: number) => void;
  set: (next: SaveData) => void;
  apply: <T>(result: Result<T>, onOk?: (data: T) => void) => boolean;
  toast: (text: string, bad?: boolean) => void;
  dismiss: (id: number) => void;
  beginBattle: (encounter: Encounter, auto?: boolean) => void;
  endBattle: () => void;
  setAutoHunt: (on: boolean) => void;
  setFocusHunt: (groundId: string | null) => void;
  openModal: (id: Exclude<ModalId, null>) => void;
  closeModal: () => void;
  toggleFullscreen: () => Promise<void>;
}

const Ctx = createContext<Store | null>(null);

const ERROR_TEXT: Record<string, string> = {
  NO_OWNED_CARD: '보유하지 않은 카드입니다.',
  NOT_ENOUGH_CURRENCY: '재화가 부족합니다.',
  NOT_ENOUGH_DUPES: '중복 카드가 부족합니다. (최초 1장은 보호)',
  NOT_ENOUGH_ESSENCE: '각성의 정수가 부족합니다.',
  BAD_GRADE: '해당 등급은 이 화면에서 다룰 수 없습니다.',
  BAD_PICKS: '재료 선택이 올바르지 않습니다.',
  ALREADY_MAX: '이미 최대 각성(5성)입니다.',
  NOT_CONFIRMED: '최종 확인에 체크해야 진행됩니다.',
  ALREADY_CLAIMED: '이미 수령한 보상입니다.',
  NOT_COMPLETE: '아직 완성되지 않은 컬렉션입니다.',
  ALREADY_SUPPLIED: '오늘은 이미 받았습니다.',
  NOT_ENOUGH_MATERIALS: '제작 재료가 부족합니다.',
  NOT_ENOUGH_GOLD: '골드가 부족합니다.',
  NOT_OWNED_RELIC: '보유하지 않은 유물입니다.',
  WRONG_SLOT: '이 슬롯에 장착할 수 없는 유물입니다.',
  NOT_OWNED_CHAR: '보유하지 않은 캐릭터입니다.',
  BAD_SLOT: '잘못된 슬롯입니다.',
  SPAWN_COOLDOWN: '아직 재출현하지 않았습니다.',
  NODE_COOLDOWN: '채집 장소가 아직 재생성되지 않았습니다.',
  BOSS_LOCKED: '정예 몬스터 2회 처치 후 보스가 출현합니다.',
  BOSS_COOLDOWN: '보스가 아직 출현하지 않았습니다.',
  NO_PARTY: '군단을 먼저 편성하세요.',
  NOT_ENOUGH_EXPLORATION: '탐험도가 부족합니다.',
  AUTO_LOCKED: '계정 Lv.10부터 자동전투·자동사냥을 무료로 쓸 수 있습니다.',
  UNKNOWN: '처리할 수 없습니다.',
};

export function errorText(code: string): string {
  return ERROR_TEXT[code] ?? '처리할 수 없습니다.';
}

/** 전체화면 + 가로 방향 고정 시도(미지원 브라우저는 조용히 무시) */
export async function requestGameFullscreen(): Promise<boolean> {
  try {
    const el = document.documentElement as HTMLElement & { webkitRequestFullscreen?: () => Promise<void> };
    if (!document.fullscreenElement) {
      if (el.requestFullscreen) await el.requestFullscreen({ navigationUI: 'hide' });
      else if (el.webkitRequestFullscreen) await el.webkitRequestFullscreen();
    }
    const orientation = screen.orientation as ScreenOrientation & { lock?: (o: string) => Promise<void> };
    if (orientation?.lock) {
      try { await orientation.lock('landscape'); } catch { /* iOS 등 미지원 */ }
    }
    return !!document.fullscreenElement;
  } catch {
    return false;
  }
}

export async function exitGameFullscreen(): Promise<void> {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    const orientation = screen.orientation as ScreenOrientation & { unlock?: () => void };
    orientation?.unlock?.();
  } catch {
    /* ignore */
  }
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const initial = useMemo(() => loadGame(), []);
  const [state, setState] = useState<SaveData>(initial.state);
  const [screen, setScreen] = useState<ScreenId>('title');
  const [detailId, setDetailId] = useState<number | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [battleSession, setBattleSession] = useState<BattleSession | null>(null);
  const [autoHunt, setAutoHuntState] = useState(false);
  const [focusHunt, setFocusHuntState] = useState<string | null>(null);
  const [modal, setModal] = useState<ModalId>(null);
  const [fullscreen, setFullscreen] = useState(false);
  const seq = useRef(1);

  useEffect(() => {
    saveGame(state);
  }, [state]);

  useEffect(() => {
    const onChange = () => setFullscreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, []);

  const toast = useCallback((text: string, bad?: boolean) => {
    const id = seq.current++;
    setToasts((prev) => [...prev.slice(-2), { id, text, bad }]);
    window.setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 2800);
  }, []);

  const go = useCallback((next: ScreenId, id?: number) => {
    if (id !== undefined) setDetailId(id);
    setScreen(next);
    setModal(null);
  }, []);

  const apply = useCallback(
    <T,>(result: Result<T>, onOk?: (data: T) => void) => {
      if (result.ok) {
        setState(result.state);
        onOk?.(result.data);
        return true;
      }
      toast(errorText(result.error), true);
      return false;
    },
    [toast],
  );

  const beginBattle = useCallback((encounter: Encounter, auto = false) => {
    setBattleSession({ encounter, auto, seed: (Date.now() ^ Math.floor(Math.random() * 0x7fffffff)) >>> 0, startedAt: Date.now() });
    setScreen('battle');
  }, []);

  const endBattle = useCallback(() => {
    setBattleSession(null);
    setScreen('field');
  }, []);

  const setAutoHunt = useCallback((on: boolean) => {
    if (on && !canAuto(initial.state.account.level)) {
      toast(errorText('AUTO_LOCKED'), true);
      return;
    }
    setAutoHuntState(on);
  }, [initial.state.account.level, toast]);

  const setFocusHunt = useCallback((groundId: string | null) => setFocusHuntState(groundId), []);

  const openModal = useCallback((id: Exclude<ModalId, null>) => setModal(id), []);
  const closeModal = useCallback(() => setModal(null), []);

  const toggleFullscreen = useCallback(async () => {
    if (document.fullscreenElement) {
      await exitGameFullscreen();
      setFullscreen(false);
      toast('전체화면을 종료했습니다.');
    } else {
      const ok = await requestGameFullscreen();
      setFullscreen(ok);
      toast(ok ? '전체화면 · 가로 모드로 전환했습니다.' : '이 브라우저는 전체화면 고정을 지원하지 않습니다.', !ok);
    }
  }, [toast]);

  const value: Store = {
    state,
    status: initial.status,
    screen,
    detailId,
    toasts,
    battleSession,
    autoHunt,
    focusHunt,
    modal,
    fullscreen,
    go,
    set: setState,
    apply,
    toast,
    dismiss: (id) => setToasts((prev) => prev.filter((t) => t.id !== id)),
    beginBattle,
    endBattle,
    setAutoHunt,
    setFocusHunt,
    openModal,
    closeModal,
    toggleFullscreen,
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore(): Store {
  const s = useContext(Ctx);
  if (!s) throw new Error('StoreProvider missing');
  return s;
}

export function gradeColor(grade: keyof typeof GRADE_META_BY): string {
  return GRADE_META_BY[grade].color;
}

export function gradeOf(id: number) {
  return CHARACTER_BY_ID[id]?.grade ?? 'N';
}
