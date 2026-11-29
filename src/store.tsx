import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { GRADE_META_BY } from './data/config';
import { CHARACTER_BY_ID } from './data/characters';
import { loadGame, saveGame, type LoadStatus } from './engine/save';
import type { SaveData, ScreenId } from './engine/types';
import type { Result } from './engine/game';

export interface Toast {
  id: number;
  text: string;
  bad?: boolean;
}

interface Store {
  state: SaveData;
  status: LoadStatus;
  screen: ScreenId;
  detailId: number | null;
  toasts: Toast[];
  go: (screen: ScreenId, detailId?: number) => void;
  set: (next: SaveData) => void;
  apply: <T>(result: Result<T>, onOk?: (data: T) => void) => boolean;
  toast: (text: string, bad?: boolean) => void;
  dismiss: (id: number) => void;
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
};

export function errorText(code: string): string {
  return ERROR_TEXT[code] ?? '처리할 수 없습니다.';
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const initial = useMemo(() => loadGame(), []);
  const [state, setState] = useState<SaveData>(initial.state);
  const [screen, setScreen] = useState<ScreenId>('title');
  const [detailId, setDetailId] = useState<number | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const seq = useRef(1);

  useEffect(() => {
    saveGame(state);
  }, [state]);

  const toast = useCallback((text: string, bad?: boolean) => {
    const id = seq.current++;
    setToasts((prev) => [...prev.slice(-2), { id, text, bad }]);
    window.setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 2600);
  }, []);

  const go = useCallback((next: ScreenId, id?: number) => {
    if (id !== undefined) setDetailId(id);
    setScreen(next);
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

  const value: Store = {
    state,
    status: initial.status,
    screen,
    detailId,
    toasts,
    go,
    set: setState,
    apply,
    toast,
    dismiss: (id) => setToasts((prev) => prev.filter((t) => t.id !== id)),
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
