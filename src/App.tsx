import { useEffect } from 'react';
import { StoreProvider, useStore } from './store';
import { TitleScreen } from './screens/Title';
import { LobbyScreen } from './screens/Lobby';
import { SummonScreen } from './screens/Summon';
import { CodexScreen } from './screens/Codex';
import { DetailScreen } from './screens/Detail';
import { FusionScreen } from './screens/Fusion';
import { AwakeningScreen } from './screens/Awakening';
import { CollectionScreen } from './screens/Collection';
import { SettingsScreen } from './screens/Settings';
import { ArtSheet } from './components/ArtSheet';
import type { ScreenId } from './engine/types';
import './styles.css';

const NAV: { id: ScreenId; no: string; ico: string; label: string }[] = [
  { id: 'lobby', no: '01', ico: '▤', label: '로비' },
  { id: 'summon', no: '02', ico: '✧', label: '소환' },
  { id: 'codex', no: '03', ico: '▥', label: '도감' },
  { id: 'fusion', no: '04', ico: '⌘', label: '합성' },
  { id: 'awakening', no: '05', ico: '✦', label: '각성' },
  { id: 'collection', no: '06', ico: '❑', label: '컬렉션' },
  { id: 'settings', no: '07', ico: '⚙', label: '설정' },
];

const CRUMB: Record<ScreenId, string> = {
  title: 'CH.00 · 시작',
  lobby: 'CH.01 · 메인 로비',
  summon: 'CH.02 · 카드 소환',
  codex: 'CH.03 · 보유 카드 · 도감',
  detail: 'CH.03-B · 카드 상세',
  fusion: 'CH.04 · 승급 합성',
  genesis: 'CH.04-B · 태초 전용 합성',
  awakening: 'CH.05 · 각성',
  collection: 'CH.06 · 컬렉션',
  settings: 'CH.07 · 설정 · 확률 안내',
};

function TopBar() {
  const { state, screen, go } = useStore();
  const essenceShow = screen === 'awakening' || state.currencies.essence > 0;
  return (
    <div className="topbar">
      <div className="brand">
        <div className="brand-mark">무명록</div>
        <div className="brand-sub">MUMYEONGNOK</div>
      </div>
      <div className="crumb">{CRUMB[screen]}</div>
      <div className="top-spacer" />
      <div className="currency-row">
        <div className="currency" title="골드">
          <span className="ico">◎</span>
          <span className="num">{state.currencies.gold.toLocaleString()}</span>
          <span className="lbl">골드</span>
        </div>
        <div className="currency" title="기억의 파편">
          <span className="ico">✧</span>
          <span className="num">{state.currencies.shards.toLocaleString()}</span>
          <span className="lbl">파편</span>
        </div>
        <div className="currency" title="무료 소환권">
          <span className="ico">▭</span>
          <span className="num">{state.currencies.tickets}</span>
          <span className="lbl">소환권</span>
        </div>
        {essenceShow && (
          <div className="currency" title="각성의 정수">
            <span className="ico">◇</span>
            <span className="num">{state.currencies.essence}</span>
            <span className="lbl">정수</span>
          </div>
        )}
      </div>
      <button className="icon-btn" onClick={() => go('lobby')} aria-label="플레이어 정보">
        ⓘ
      </button>
      <button className="icon-btn" onClick={() => go('settings')} aria-label="설정">
        ⚙
      </button>
    </div>
  );
}

function Dock() {
  const { screen, go } = useStore();
  const active = (id: ScreenId) =>
    id === screen || (id === 'codex' && screen === 'detail') || (id === 'fusion' && screen === 'genesis');
  return (
    <nav className="dock" aria-label="주요 화면">
      {NAV.map((n) => (
        <button
          key={n.id}
          className={`dock-item ${active(n.id) ? 'active' : ''}`}
          onClick={() => go(n.id)}
          data-nav={n.id}
        >
          <span className="no">{n.no}</span>
          <span className="ico">{n.ico}</span>
          <span>{n.label}</span>
        </button>
      ))}
    </nav>
  );
}

function Toasts() {
  const { toasts } = useStore();
  return (
    <div className="toast-wrap" data-testid="toasts">
      {toasts.map((t) => (
        <div key={t.id} className={`toast ${t.bad ? 'bad' : ''}`}>
          {t.text}
        </div>
      ))}
    </div>
  );
}

function Shell() {
  const { screen } = useStore();
  const sheetMode = typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('sheet') === '1';

  // 20:9 스테이지 스케일 계산 (CSS min()은 길이/숫자 나눗셈이 안 되므로 JS로 계산)
  useEffect(() => {
    const fit = () => {
      const u = Math.min(window.innerWidth / 2400, window.innerHeight / 1080);
      document.documentElement.style.setProperty('--u', String(u));
    };
    fit();
    window.addEventListener('resize', fit);
    window.addEventListener('orientationchange', fit);
    return () => {
      window.removeEventListener('resize', fit);
      window.removeEventListener('orientationchange', fit);
    };
  }, []);

  // 세로 진입 안내(가로 전용) — 회전 유도
  useEffect(() => {
    const check = () => {
      const portrait = window.innerHeight > window.innerWidth * 1.15 && window.innerWidth < 900;
      document.body.classList.toggle('portrait-warn', portrait);
    };
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  if (sheetMode) {
    return (
      <div className="app">
        <div className="stage">
          <ArtSheet />
        </div>
      </div>
    );
  }

  if (screen === 'title') {
    return (
      <div className="app">
        <div className="stage">
          <TitleScreen />
          <Toasts />
        </div>
      </div>
    );
  }

  return (
    <div className="app">
      <div className="stage">
        <div className="screen">
          <TopBar />
          <div className="grow" style={{ display: 'flex', flexDirection: 'column', minHeight: 0 }}>
            {screen === 'lobby' && <LobbyScreen />}
            {screen === 'summon' && <SummonScreen />}
            {screen === 'codex' && <CodexScreen />}
            {screen === 'detail' && <DetailScreen />}
            {screen === 'fusion' && <FusionScreen />}
            {screen === 'genesis' && <FusionScreen genesis />}
            {screen === 'awakening' && <AwakeningScreen />}
            {screen === 'collection' && <CollectionScreen />}
            {screen === 'settings' && <SettingsScreen />}
          </div>
          <Dock />
        </div>
        <Toasts />
      </div>
    </div>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <Shell />
    </StoreProvider>
  );
}
