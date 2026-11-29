import { useStore, requestGameFullscreen } from '../store';
import { CHARACTER_BY_ID } from '../data/characters';

export function TitleScreen() {
  const { state, go, openModal, toggleFullscreen, fullscreen } = useStore();
  const hasSave = Object.keys(state.cards).length > 0 || state.counters.summons > 0
    || (state.fieldProgress?.hunts && Object.keys(state.fieldProgress.hunts).length > 0);
  const featured = CHARACTER_BY_ID[50];

  const enter = async () => {
    await requestGameFullscreen();
    go('lobby');
  };

  return (
    <div className="title-screen">
      <div className="title-bg" aria-hidden="true" />
      <button className="icon-btn title-fullscreen" onClick={() => void toggleFullscreen()} aria-label="전체화면" title="전체화면" data-testid="title-fullscreen">
        {fullscreen ? '⤡' : '⛶'}
      </button>

      <div className="wordmark" aria-label="무명록">
        <div className="wordmark-main">무명록</div>
        <div className="wordmark-rule"><i /><span>無名錄</span><i /></div>
        <div className="wordmark-sub">MUMYEONGNOK · 잊힌 이름을 잇는 기록</div>
      </div>
      <div className="title-tagline">잊힌 이름을 잇는 기록</div>

      <div className="title-actions">
        <button className="btn primary wide" onClick={() => void enter()} data-testid="title-start">
          {hasSave ? '이어하기' : '게스트로 시작'}
        </button>
        <button className="btn wide" onClick={() => openModal('login')} data-testid="title-login">
          로그인 · 회원가입
        </button>
        <button className="btn ghost wide" onClick={() => go('settings')} data-testid="title-settings">
          게임 설정
        </button>
      </div>

      <div className="title-links">
        <button className="title-link" onClick={() => openModal('terms')}>이용약관</button>
        <button className="title-link" onClick={() => openModal('privacy')}>개인정보처리방침</button>
        <button className="title-link" onClick={() => openModal('notice')}>공지사항</button>
        <button className="title-link" onClick={() => openModal('probability')}>확률 안내</button>
      </div>

      <div className="title-meta">
        태초(LR) {featured.name}은 어떤 소환에서도 나오지 않습니다 · UR 중복 4장의 봉합 의식으로만 획득
        <br />
        V6.4 웹/PWA 프로토타입 · 확률형 아이템 확률 공개(게임산업법 제33조②) · 게스트 기록은 이 기기에 저장
      </div>
      <div style={{ position: 'absolute', right: 'calc(8px + var(--safe-r))', bottom: 'calc(8px + var(--safe-b))', fontSize: 10, color: '#8fa295', zIndex: 2 }}>
        v6.4 · {new Date(__BUILD_TIME__).toISOString().slice(0, 10)}
      </div>
      <button className="btn tiny-btn ghost" style={{ position: 'absolute', left: 'calc(8px + var(--safe-l))', bottom: 'calc(8px + var(--safe-b))', zIndex: 2 }} onClick={() => openModal('notice')}>
        공지
      </button>
    </div>
  );
}
