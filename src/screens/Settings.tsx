import { useState } from 'react';
import { useStore } from '../store';
import { CHARACTERS, GRADES } from '../data/characters';
import { GRADE_META, GRADE_META_BY, perCharacterRate, GENESIS } from '../data/config';
import { devGrant, devGrantAllCards, devGrantMaterials, toggleSetting } from '../engine/game';
import { devGrantField, devSetLevel, devUnlockBoss } from '../engine/field';
import { addRelic } from '../engine/relics';
import { RELICS } from '../data/relics';
import { ProbabilityPanel } from '../components/ProbabilityPanel';
import { hashPayload, isDevMode, setDevMode, SAVE_KEY, wipeSave } from '../engine/save';
import { createInitialState } from '../engine/game';
import { ProbabilityTable } from '../components/CardTile';

export function SettingsScreen() {
  const { state, set, status, toast, openModal } = useStore();
  const [dev, setDev] = useState(isDevMode());
  const [confirmWipe, setConfirmWipe] = useState(false);
  const [tab, setTab] = useState<'general' | 'rates' | 'logs' | 'legal'>('general');
  const savedSize = (() => {
    try { return localStorage.getItem(SAVE_KEY)?.length ?? 0; } catch { return 0; }
  })();

  return (
    <div className="body two">
      <div className="panel scroll">
        <div className="panel-title">설정 <span className="sub">V6.0 프로토타입</span></div>
        <div className="chips">
          <button className={`chip ${tab === 'general' ? 'on' : ''}`} onClick={() => setTab('general')}>일반</button>
          <button className={`chip ${tab === 'rates' ? 'on' : ''}`} onClick={() => setTab('rates')}>확률 안내</button>
          <button className={`chip ${tab === 'logs' ? 'on' : ''}`} onClick={() => setTab('logs')}>기록·저장</button>
          <button className={`chip ${tab === 'legal' ? 'on' : ''}`} onClick={() => setTab('legal')}>게임 이용 안내</button>
        </div>
        <div className="rule" />

        {tab === 'general' && (
          <div className="stack">
            <div className="row">
              <span className="grow">소환 연출 건너뛰기</span>
              <button className="btn tiny-btn" onClick={() => set(toggleSetting(state, 'skipSummonAnim', !state.settings.skipSummonAnim))}>
                {state.settings.skipSummonAnim ? '켜짐' : '꺼짐'}
              </button>
            </div>
            <div className="row">
              <span className="grow">그래픽 품질</span>
              <button className="btn tiny-btn" onClick={() => set(toggleSetting(state, 'quality', state.settings.quality === 'high' ? 'low' : 'high'))}>
                {state.settings.quality === 'high' ? '높음 (60FPS 목표)' : '낮음 (저사양)'}
              </button>
            </div>
            <div className="row">
              <span className="grow">사운드 (Web Audio 효과음)</span>
              <button className="btn tiny-btn" onClick={() => set(toggleSetting(state, 'sound', !state.settings.sound))} data-testid="toggle-sound">
                {state.settings.sound ? '켜짐' : '꺼짐'}
              </button>
            </div>
            <div className="row">
              <span className="grow">화면 진동 (성공 연출)</span>
              <button className="btn tiny-btn" onClick={() => set(toggleSetting(state, 'vibration', state.settings.vibration === false))} data-testid="toggle-vibration">
                {state.settings.vibration === false ? '꺼짐' : '켜짐'}
              </button>
            </div>
            <div className="row">
              <span className="grow">이펙트 품질 (파티클·마법진)</span>
              <button className="btn tiny-btn" onClick={() => {
                const cur = state.settings.effects ?? 'high';
                const next = cur === 'high' ? 'normal' : cur === 'normal' ? 'low' : 'high';
                set(toggleSetting(state, 'effects', next));
              }} data-testid="toggle-effects">
                {state.settings.effects === 'low' ? '낮음' : state.settings.effects === 'normal' ? '보통' : '높음'}
              </button>
            </div>
            <div className="row">
              <span className="grow">연출 건너뛰기 (합성·태초·각성)</span>
              <button className="btn tiny-btn" onClick={() => set(toggleSetting(state, 'skipSummonAnim', !state.settings.skipSummonAnim))}>
                {state.settings.skipSummonAnim ? '켜짐' : '꺼짐'}
              </button>
            </div>
            <div className="rule" />
            <div className="section-label">계정</div>
            <div className="row"><span className="grow">기록자 이름</span><span>{state.account.name}</span></div>
            <div className="row"><span className="grow">계정 레벨</span><span className="num">{state.account.level}</span></div>
            <div className="row"><span className="grow">총 소환</span><span className="num">{state.counters.summons}</span></div>
            <div className="row"><span className="grow">총 합성</span><span className="num">{state.counters.fusions}</span></div>
            <div className="row"><span className="grow">태초 천장</span><span className="num gold">{state.pity.genesisFailStreak}/{GENESIS.pityThreshold}</span></div>
            <div className="rule" />
            <div className="section-label">개발 모드 (테스트 전용)</div>
            <div className="tiny muted">제26장: 테스트용 재화 충전은 내부 프로토타입에서만 제공하며 실제 서비스 경로에서는 제거됩니다.</div>
            <div className="rowflex" style={{ gap: 10 }}>
              <button className="btn tiny-btn" onClick={() => { const on = !dev; setDev(on); setDevMode(on); toast(on ? '개발 모드를 켰습니다.' : '개발 모드를 껐습니다.'); }}>
                개발 모드 {dev ? '끄기' : '켜기'}
              </button>
              {dev && <span className="tag gold">개발 모드 활성</span>}
            </div>
            {dev && (
              <div className="rowflex wrap" style={{ gap: 6 }}>
                <button className="btn tiny-btn primary" onClick={() => { set(devGrant(state)); toast('테스트 재화 충전 완료'); }} data-testid="dev-grant">재화 충전</button>
                <button className="btn tiny-btn" onClick={() => { set(devGrantMaterials(state)); toast('UR 중복 재료 지급'); }} data-testid="dev-ur">UR 재료 지급</button>
                <button className="btn tiny-btn" onClick={() => { set(devGrantAllCards(state)); toast('전 카드 5장씩 지급(테스트)'); }} data-testid="dev-cards">전 카드 지급</button>
                <button className="btn tiny-btn" onClick={() => { set(devGrantField(state)); toast('제작 재료·골드 지급'); }} data-testid="dev-field">제작 재료 지급</button>
                <button className="btn tiny-btn" onClick={() => { set(devSetLevel(state, 9)); toast('계정 Lv.9 — 자동전투 잠금 상태'); }} data-testid="dev-lv9">Lv.9</button>
                <button className="btn tiny-btn" onClick={() => { set(devSetLevel(state, 10)); toast('계정 Lv.10 — 자동전투·자동사냥 해금'); }} data-testid="dev-lv10">Lv.10</button>
                <button className="btn tiny-btn" onClick={() => { set(devUnlockBoss(state)); toast('필드 보스 출현 조건 충족'); }} data-testid="dev-boss">보스 해금</button>
                <button className="btn tiny-btn" onClick={() => { let s = state; for (const r of RELICS.filter((x) => x.grade === 'SSR' || x.grade === 'N')) s = addRelic(s, r.id, 1); set(s); toast('테스트 유물 지급(N·SSR)'); }} data-testid="dev-relics">유물 지급</button>
              </div>
            )}
          </div>
        )}

        {tab === 'rates' && (
          <div className="stack">
            <div className="rowflex" style={{ justifyContent: 'space-between' }}>
              <span className="section-label">확률 안내 — 실제 코드 값</span>
              <button className="btn tiny-btn primary" onClick={() => openModal('probability')} data-testid="open-probability">전체 화면으로</button>
            </div>
            <ProbabilityPanel compact />
          </div>
        )}

        {tab === 'logs' && (
          <div className="stack">
            <div className="section-label">저장 상태</div>
            <div className="row">
              <span className="grow">무결성 검증</span>
              <span className={status === 'corrupt' ? 'danger' : 'ok'}>
                {status === 'ok' ? '정상 (해시 일치)' : status === 'recovered' ? '백업에서 복구됨' : status === 'corrupt' ? '손상 감지 — 새 기록으로 시작' : '신규 기록'}
              </span>
            </div>
            <div className="row"><span className="grow">저장 위치</span><span className="tiny muted">localStorage · {SAVE_KEY}</span></div>
            <div className="row"><span className="grow">저장 크기</span><span className="num tiny">{savedSize.toLocaleString()} bytes</span></div>
            <div className="row"><span className="grow">현재 해시</span><span className="tiny muted num">{hashPayload(JSON.stringify(state)).slice(0, 16)}…</span></div>
            <div className="row"><span className="grow">최근 갱신</span><span className="tiny muted">{new Date(state.updatedAt).toLocaleString('ko-KR', { hour12: false })}</span></div>
            <div className="hint">카드 복제·재화 변조·확률 변조를 막기 위해 저장 본문과 해시를 함께 보관하고, 손상 시 마지막 정상 백업으로 되돌립니다. 클라이언트 저장은 내부 테스트용이며 정식 서비스에서는 서버 검증이 필요합니다.</div>
            <div className="rule" />
            <div className="section-label">태초 획득 기록</div>
            <div className="scroll-y" style={{ maxHeight: 220 }}>
              {state.logs.fusions.filter((f) => f.kind === 'genesis').slice(0, 40).map((f) => (
                <div className="row" key={f.id} style={{ fontSize: 15 }}>
                  <span className="muted num" style={{ minWidth: 120 }}>{new Date(f.at).toLocaleString('ko-KR', { hour12: false })}</span>
                  <span className={f.success ? 'gold' : 'muted'} style={{ minWidth: 120 }}>{f.success ? '성공 (아르케온)' : f.guaranteed ? '확정 실패' : '실패'}</span>
                  <span className="tiny muted">반환 {f.returnedIds.length}장 · 재료 {f.materialIds.length}장</span>
                </div>
              ))}
              {state.logs.fusions.filter((f) => f.kind === 'genesis').length === 0 && <div className="small muted">아직 봉합 기록이 없습니다.</div>}
            </div>
            <div className="rule" />
            <div className="section-label">합성 기록</div>
            <div className="scroll-y" style={{ maxHeight: 200 }}>
              {state.logs.fusions.slice(0, 30).map((f) => (
                <div className="row" key={f.id} style={{ fontSize: 15 }}>
                  <span className="muted num" style={{ minWidth: 120 }}>{new Date(f.at).toLocaleString('ko-KR', { hour12: false })}</span>
                  <span style={{ width: 120 }}>{f.fromGrade}→{f.toGrade}</span>
                  <span className={f.success ? 'gold' : 'muted'}>{f.success ? '성공' : '실패'}</span>
                </div>
              ))}
              {state.logs.fusions.length === 0 && <div className="small muted">합성 기록이 없습니다.</div>}
            </div>
            <div className="rule" />
            <button className="btn sm ghost" onClick={() => setConfirmWipe(true)} data-testid="wipe">기록 초기화</button>
          </div>
        )}

        {tab === 'legal' && (
          <div className="stack">
            <div className="section-label">확률형 아이템 확률 공개</div>
            <div className="small" style={{ lineHeight: 1.7 }}>
              게임산업법 제33조 제2항 및 같은 법 시행령 제19조의2에 따라 확률형 아이템의 종류·확률을 이용자가 확인할 수 있도록 공개합니다. 본 화면의 등급별·캐릭터별 확률은 실제 구현 코드의 상수와 동일하며, 결제 여부에 따른 차등이나 개인별 조작은 존재하지 않습니다.
            </div>
            <div className="section-label">태초(LR) 등급</div>
            <div className="small" style={{ lineHeight: 1.7 }}>
              태초는 소환 확률 0%로 소환 대상에서 제외되며, 신격 중복 카드 4장의 합성으로만 획득합니다. 직접 판매·확정 판매·선택권·이벤트 직접 지급은 제공하지 않습니다.
            </div>
            <div className="section-label">확정 캐릭터 상품 범위</div>
            <div className="small">확정 캐릭터 상품은 N~SSR 범위에서만 검토하며, UR·LR은 판매 대상이 아닙니다. 초기 프로토타입에는 현금 결제 기능이 없습니다.</div>
            <div className="section-label">데이터·보안</div>
            <div className="small">현재 저장은 브라우저 localStorage 기반이며 내부 테스트용입니다. 정식 상업 서비스 전에는 서버 기반 검증(카드 복제·재화 변조·확률 변조·천장 조작 방지)으로 전환해야 합니다.</div>
            <div className="section-label">저작권·아트</div>
            <div className="small">카드 아트는 기존 제작 원화 7종과 데이터 기반 자체 생성 페이퍼컷 SVG 43종으로 구성됩니다. 외부 유료 이미지·외주는 사용하지 않았습니다.</div>
            <div className="ok tiny">문의·환불·청소년 보호 정책은 정식 출시 전 별도 고지합니다.</div>
          </div>
        )}
      </div>

      <div className="panel scroll">
        <div className="panel-title">현재 확률 요약</div>
        <table className="tbl">
          <thead><tr><th>등급</th><th>수량</th><th>확률</th></tr></thead>
          <tbody>
            {GRADE_META.map((g) => (
              <tr key={g.grade}>
                <td style={{ color: g.color }}>{g.grade}</td>
                <td className="num">{g.count}</td>
                <td className="num">{g.ratePct}%</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="rule" />
        <div className="section-label">등급 분포</div>
        {GRADES.map((g) => {
          const total = CHARACTERS.filter((c) => c.grade === g).length;
          return (
            <div className="row" key={g} style={{ fontSize: 15 }}>
              <span style={{ color: GRADE_META_BY[g].color, width: 46 }}>{g}</span>
              <span className="grow muted">{GRADE_META_BY[g].matte}</span>
              <span className="num">{total}종</span>
            </div>
          );
        })}
        <div className="rule" />
        <div className="section-label">테스트 상태</div>
        <div className="row"><span className="grow">단위 테스트</span><span className="ok">npm test</span></div>
        <div className="row"><span className="grow">E2E (20:9·19.5:9·16:9·4:3)</span><span className="ok">tests/e2e</span></div>
        <div className="row"><span className="grow">PWA</span><span className="ok">manifest + service worker</span></div>
        <div className="tiny muted">V6.4 반응형 레이아웃 — 세로 화면에서도 플레이할 수 있으며, 가로·전체화면을 권장합니다.</div>
      </div>

      {confirmWipe && (
        <div className="overlay">
          <div className="dialog" style={{ width: 'min(820px, 94dvw)' }}>
            <h2>기록을 초기화할까요?</h2>
            <div className="small">보유 카드·재화·천장·컬렉션 기록이 모두 사라집니다. 이 동작은 되돌릴 수 없습니다.</div>
            <div className="dialog-actions">
              <button className="btn ghost" onClick={() => setConfirmWipe(false)}>취소</button>
              <button className="btn" style={{ borderColor: 'var(--danger)', color: 'var(--danger)' }} onClick={() => {
                wipeSave();
                set(createInitialState());
                setConfirmWipe(false);
                toast('기록을 초기화했습니다.');
              }} data-testid="wipe-confirm">초기화</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
