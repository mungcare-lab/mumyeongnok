import { useStore } from '../store';
import { ProbabilityPanel } from './ProbabilityPanel';

const NOTICES = [
  { t: '3단계 프로토타입 공개 — 필드 사냥·전투·유물·보스', d: '초록빛 고대 숲에서 사냥하고, 드롭된 재료로 기억의 공방에서 유물을 제작해 캐릭터에 장착한 뒤 필드 보스에 도전할 수 있습니다.' },
  { t: 'V6.4 모바일 화면 개선', d: '고정 화면 축소 방식을 폐기하고 실제 기기 화면(100dvw×100dvh·안전 영역)에 맞춘 반응형 레이아웃으로 바꿨습니다. 전체화면·가로 고정 버튼은 상단에 있습니다.' },
  { t: '확률 안내 상시 공개', d: '상단 ℹ️ 버튼과 설정에서 소환·합성·태초 천장·각성·필드 드롭·유물/재료 확률을 실제 코드 값 그대로 확인할 수 있습니다.' },
  { t: '게스트 기록 안내', d: '현재 기록은 이 기기 브라우저(localStorage)에만 저장됩니다. 계정 연동은 준비 중이며, 연동 전까지 게스트 기록은 삭제되지 않습니다.' },
  { t: '정식 서비스 전 안내', d: '본 빌드는 내부 프로토타입입니다. 결제 기능은 없으며, 정식 출시 전 법률·플랫폼 정책 검토를 거칩니다.' },
];

const TERMS = [
  '본 게임은 내부 검증용 프로토타입이며, 정식 서비스가 아닙니다.',
  '현재 결제·현금 거래 기능은 제공하지 않습니다. 확률형 아이템의 확률은 게임 내 확률 안내에 공개합니다.',
  '게스트 기록은 이용 중인 브라우저에 저장되며, 브라우저 데이터 삭제·기기 변경 시 복구되지 않을 수 있습니다.',
  '정식 출시 전 이용약관은 법률 검토를 거쳐 확정되며, 그 전까지 본 안내가 임시로 적용됩니다.',
  '비정상적인 저장 데이터 변조·복제 시도가 확인되면 내부 테스트 기록이 초기화될 수 있습니다.',
];

const PRIVACY = [
  '프로토타입은 회원가입 없이 게스트로 플레이할 수 있으며, 닉네임·진행 기록·보유 카드·유물 정보가 브라우저 localStorage에 저장됩니다.',
  '현재 서버로 전송되는 개인정보는 없습니다. 게임 플레이 중 외부 AI API 호출도 하지 않습니다.',
  '결제 정보·주민등록번호·건강 정보 등 민감정보는 수집하지 않습니다.',
  '브라우저 저장 데이터는 이용자가 직접 삭제할 수 있으며, 삭제 시 게스트 기록은 복구되지 않습니다.',
  '계정 연동(이메일 로그인)은 준비 중이며, 도입 시 수집 항목·보관 기간을 별도로 고지합니다.',
];

export function GameModals() {
  const { modal, closeModal } = useStore();
  if (!modal) return null;

  const body = () => {
    switch (modal) {
      case 'notice':
        return (
          <>
            <h2>공지사항</h2>
            <div className="stack" data-testid="notice-modal">
              {NOTICES.map((n) => (
                <div className="notice-item" key={n.t}>
                  <div className="t">{n.t}</div>
                  <div className="d">{n.d}</div>
                </div>
              ))}
            </div>
            <div className="dialog-actions"><button className="btn primary" onClick={closeModal}>닫기</button></div>
          </>
        );
      case 'probability':
        return (
          <>
            <h2>확률 안내</h2>
            <ProbabilityPanel />
            <div className="dialog-actions"><button className="btn primary" onClick={closeModal}>닫기</button></div>
          </>
        );
      case 'terms':
        return (
          <>
            <h2>이용약관 (임시)</h2>
            <div className="stack">
              {TERMS.map((t, i) => <div className="small" key={i}>{i + 1}. {t}</div>)}
            </div>
            <div className="dialog-actions"><button className="btn primary" onClick={closeModal}>확인</button></div>
          </>
        );
      case 'privacy':
        return (
          <>
            <h2>개인정보처리방침 (임시)</h2>
            <div className="stack">
              {PRIVACY.map((t, i) => <div className="small" key={i}>{i + 1}. {t}</div>)}
            </div>
            <div className="dialog-actions"><button className="btn primary" onClick={closeModal}>확인</button></div>
          </>
        );
      case 'login':
        return (
          <>
            <h2>로그인 · 회원가입</h2>
            <div className="notice-item">
              <div className="t">계정 연동 준비 중입니다</div>
              <div className="d">
                현재는 실제 인증 서버가 연결되지 않아 로그인·회원가입을 제공하지 않습니다. 가짜 로그인 성공 처리도 하지 않습니다.
                무료 백엔드(Supabase Auth 등) 연동이 준비되면 이메일 인증 기반으로 열릴 예정이며, 그때까지 게스트 기록은 이 기기에 그대로 보존됩니다.
              </div>
            </div>
            <div className="kv"><span className="k">현재 모드</span><span className="v">게스트 (기기 저장)</span></div>
            <div className="kv"><span className="k">계정 연동</span><span className="v">미연결 · 준비 중</span></div>
            <div className="dialog-actions">
              <button className="btn primary" onClick={closeModal}>게스트로 계속</button>
            </div>
          </>
        );
      default:
        return null;
    }
  };

  return (
    <div className="overlay" onClick={closeModal} role="dialog" aria-modal="true">
      <div className="dialog" style={{ width: modal === 'notice' || modal === 'login' ? 'min(760px, 94dvw)' : 'min(1100px, 94dvw)' }} onClick={(e) => e.stopPropagation()}>
        {body()}
      </div>
    </div>
  );
}
