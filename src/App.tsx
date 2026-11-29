import { useEffect, useState } from 'react';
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
import { FieldScreen } from './screens/Field';
import { PartyScreen } from './screens/Party';
import { WorkshopScreen } from './screens/Workshop';
import { RelicsScreen } from './screens/Relics';
import { BattleScreen } from './screens/Battle';
import { ArtSheet } from './components/ArtSheet';
import { GameModals } from './components/Modals';
import type { ScreenId } from './engine/types';
import './styles.css';

const NAV: { id: ScreenId; no: string; ico: string; label: string }[] = [
  { id: 'lobby', no: '01', ico: '▤', label: '로비' },
  { id: 'field', no: '02', ico: '⌖', label: '필드' },
  { id: 'party', no: '03', ico: '⚑', label: '군단' },
  { id: 'summon', no: '04', ico: '✧', label: '소환' },
  { id: 'codex', no: '05', ico: '▥', label: '도감' },
  { id: 'fusion', no: '06', ico: '⌘', label: '합성' },
  { id: 'awakening', no: '07', ico: '✦', label: '각성' },
  { id: 'collection', no: '08', ico: '❑', label: '컬렉션' },
];

const CRUMB: Record<ScreenId, string> = {
  title: 'CH.00 · 시작',
  lobby: 'CH.01 · 메인 로비',
  summon: 'CH.04 · 카드 소환',
  codex: 'CH.05 · 보유 카드 · 도감',
  detail: 'CH.05-B · 카드 상세',
  fusion: 'CH.06 · 승급 합성',
  genesis: 'CH.06-B · 태초 전용 합성',
  awakening: 'CH.07 · 각성',
  collection: 'CH.08 · 컬렉션',
  settings: 'CH.09 · 설정 · 확률 안내',
  field: 'CH.02 · 초록빛 고대 숲',
  party: 'CH.03 · 군단 편성',
  workshop: 'CH.03-B · 기억의 공방',
  relics: 'CH.03-C · 유물 장착',
  battle: 'CH.02-B · 전투',
};

function TopBar() {
  const { state, screen, go, openModal, toggleFullscreen, fullscreen } = useStore();
  const essenceShow = screen === 'awakening' || state.currencies.essence > 0;
  return (
    <header className="topbar">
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
      <button className="icon-btn" onClick={() => openModal('notice')} aria-label="공지사항" title="공지사항" data-testid="btn-notice">📜</button>
      <button className="icon-btn" onClick={() => openModal('probability')} aria-label="확률 안내" title="확률 안내" data-testid="btn-probability">ℹ️</button>
      <button className="icon-btn" onClick={() => void toggleFullscreen()} aria-label="전체화면" title="전체화면" data-testid="btn-fullscreen">{fullscreen ? '⤡' : '⛶'}</button>
      <button className="icon-btn" onClick={() => go('settings')} aria-label="설정" title="설정" data-testid="btn-settings">⚙</button>
    </header>
  );
}

function Dock() {
  const { screen, go } = useStore();
  const active = (id: ScreenId): boolean =>
    id === screen ||
    (id === 'party' && ['party', 'workshop', 'relics'].includes(screen)) ||
    (id === 'codex' && screen === 'detail') ||
    (id === 'fusion' && screen === 'genesis') ||
    (id === 'field' && screen === 'battle') ||
    (id === 'lobby' && screen === 'settings');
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

function RotateBanner() {
  const [portrait, setPortrait] = useState(false);
  const [closed, setClosed] = useState(false);
  useEffect(() => {
    const check = () => {
      setPortrait(window.innerHeight > window.innerWidth * 1.05);
      setClosed(false);
    };
    check();
    window.addEventListener('resize', check);
    window.addEventListener('orientationchange', check);
    return () => {
      window.removeEventListener('resize', check);
      window.removeEventListener('orientationchange', check);
    };
  }, []);
  if (!portrait || closed) return null;
  return (
    <div className="rotate-banner" role="status">
      <span>↻ 가로로 돌리면 더 넓게 플레이할 수 있어요. 지금 화면에서도 플레이할 수 있습니다.</span>
      <button onClick={() => setClosed(true)}>닫기</button>
    </div>
  );
}

function Shell() {
  const { screen } = useStore();
  const sheetMode = typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('sheet') === '1';

  if (sheetMode) {
    return (
      <div className="app">
        <div className="shell">
          <div className="screen" style={{ overflow: 'auto' }}><ArtSheet /></div>
        </div>
      </div>
    );
  }

  if (screen === 'title') {
    return (
      <div className="app">
        <TitleScreen />
        <Toasts />
        <GameModals />
        <RotateBanner />
      </div>
    );
  }

  const battle = screen === 'battle';
  return (
    <div className="app">
      <div className="shell">
        {!battle && <TopBar />}
        <main className="content">
          <div className="screen">
            {screen === 'lobby' && <LobbyScreen />}
            {screen === 'summon' && <SummonScreen />}
            {screen === 'codex' && <CodexScreen />}
            {screen === 'detail' && <DetailScreen />}
            {screen === 'fusion' && <FusionScreen />}
            {screen === 'genesis' && <FusionScreen genesis />}
            {screen === 'awakening' && <AwakeningScreen />}
            {screen === 'collection' && <CollectionScreen />}
            {screen === 'settings' && <SettingsScreen />}
            {screen === 'field' && <FieldScreen />}
            {screen === 'party' && <PartyScreen />}
            {screen === 'workshop' && <WorkshopScreen />}
            {screen === 'relics' && <RelicsScreen />}
            {screen === 'battle' && <BattleScreen />}
          </div>
        </main>
        {!battle && <Dock />}
      </div>
      <Toasts />
      <GameModals />
      <RotateBanner />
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
