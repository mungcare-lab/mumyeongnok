import { useStore } from '../store';
import { CHARACTERS, CHARACTER_BY_ID } from '../data/characters';

export function TitleScreen() {
  const { state, go, apply } = useStore();
  const hasSave = Object.keys(state.cards).length > 0 || state.counters.summons > 0;
  const featured = CHARACTER_BY_ID[50];

  return (
    <div className="title-screen">
      <div className="title-bg" aria-hidden="true" />
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', zIndex: 2 }}>
        <div className="wordmark" aria-label="무명록">
          <div className="wordmark-main">무명록</div>
          <div className="wordmark-rule"><i /><span>無名錄</span><i /></div>
          <div className="wordmark-sub">MUMYEONGNOK · 잊힌 이름을 잇는 기록</div>
        </div>
        <div style={{ marginTop: 18, fontSize: 20, letterSpacing: '0.42em', color: '#c9bfa9' }}>
          잊힌 이름을 잇는 기록
        </div>
        <div className="title-actions">
          <button className="btn primary wide" onClick={() => go('lobby')}>
            {hasSave ? '이어하기' : '기록 시작하기'}
          </button>
          <button className="btn ghost wide" onClick={() => go('summon')}>
            카드 소환
          </button>
          <button className="btn ghost wide" onClick={() => go('settings')}>
            확률 · 게임 이용 안내
          </button>
        </div>
        <div className="tiny muted" style={{ marginTop: 26, textAlign: 'center', lineHeight: 1.7 }}>
          태초(LR) {featured.name}은 어떤 소환에서도 나오지 않습니다 · 신격 중복 4장의 봉합 의식으로만 획득
          <br />
          V6.0 웹/PWA 프로토타입 · 확률형 아이템 확률 공개(게임산업법 제33조②)
        </div>
      </div>
      <div style={{ position: 'absolute', right: 40, bottom: 30, fontSize: 14, color: '#8fa295' }}>
        v6.0.1 · {CHARACTERS.length}종 · 빌드 {new Date(__BUILD_TIME__).toISOString().slice(0, 10)}
      </div>
    </div>
  );
}
