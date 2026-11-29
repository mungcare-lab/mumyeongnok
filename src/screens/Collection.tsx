import { useState } from 'react';
import { useStore } from '../store';
import { COLLECTIONS, COLLECTION_CATEGORIES, type CollectionCategory } from '../data/collections';
import { COLLECTION_CAP } from '../data/config';
import {
  bonusTotals,
  claimCollection,
  collectionProgress,
  isCollectionClaimed,
  isCollectionDone,
  registerAll,
} from '../engine/game';

export function CollectionScreen() {
  const { state, set, toast } = useStore();
  const [cat, setCat] = useState<CollectionCategory>('등급별');
  const bonuses = bonusTotals(state);
  const list = COLLECTIONS.filter((c) => c.category === cat);
  const doneCount = COLLECTIONS.filter((c) => isCollectionDone(state, c)).length;

  return (
    <div className="body two">
      <div className="panel scroll">
        <div className="panel-title">컬렉션 <span className="sub">제20장 · 10종류</span></div>
        <div className="row">
          <span className="grow">완성</span>
          <span className="num gold">{doneCount} / {COLLECTIONS.length}</span>
        </div>
        <div className="row">
          <span className="grow">수령 완료</span>
          <span className="num gold">{state.collection.claimed.length}</span>
        </div>
        <div className="row">
          <span className="grow">등록 카드</span>
          <span className="num">{state.collection.registered.length} / 50</span>
        </div>
        <button className="btn sm ghost wide" onClick={() => { set(registerAll(state)); toast('보유 카드를 모두 등록했습니다. (카드 소모 없음)'); }}>
          보유 카드 일괄 등록
        </button>
        <div className="rule" />
        <div className="section-label">누적 영구 효과 (상한 적용)</div>
        <div className="stack" style={{ gap: 8 }}>
          {([
            ['공격력', 'atk'], ['방어력', 'def'], ['최대 체력', 'hp'], ['치명타', 'crit'],
            ['상태저항', 'eff_res'], ['행동 속도', 'spd'], ['회피', 'eva'],
          ] as const).map(([label, key]) => (
            <div key={key} className="rowflex" style={{ gap: 10, fontSize: 15 }}>
              <span className="muted" style={{ width: 84 }}>{label}</span>
              <div className="progress grow"><i style={{ width: `${(bonuses.stats[key] / COLLECTION_CAP[key]) * 100}%` }} /></div>
              <span className="num gold" style={{ width: 96, textAlign: 'right' }}>+{bonuses.stats[key]}% / {COLLECTION_CAP[key]}%</span>
            </div>
          ))}
        </div>
        <div className="rule" />
        <div className="tiny muted">골드 획득 +{bonuses.goldRate}% · 경험치 +{bonuses.expRate}%</div>
        <div className="tiny muted">칭호: {bonuses.titles.length ? bonuses.titles.join(' · ') : '—'}</div>
        <div className="tiny muted">프레임: {bonuses.frames.length ? bonuses.frames.join(' · ') : '—'}</div>
        <div className="hint">컬렉션 등록은 카드를 소모하지 않습니다. 완성 보상은 1회만 수령할 수 있습니다.</div>
      </div>

      <div className="panel scroll">
        <div className="chips">
          {COLLECTION_CATEGORIES.map((c) => (
            <button key={c} className={`chip ${cat === c ? 'on' : ''}`} onClick={() => setCat(c)} data-testid={`cat-${c}`}>{c}</button>
          ))}
        </div>
        <div className="rule" />
        <div className="col-list">
          {list.map((c) => {
            const progress = collectionProgress(state, c);
            const done = isCollectionDone(state, c);
            const claimed = isCollectionClaimed(state, c.id);
            return (
              <div key={c.id} className={`col-item ${done ? 'done' : ''} ${claimed ? 'claimed' : ''}`}>
                <div className="col-head">
                  <div className="col-title">{c.title}</div>
                  <div className="num tiny" style={{ color: done ? 'var(--gold-strong)' : 'var(--muted)' }}>{progress}/{c.threshold}</div>
                </div>
                <div className="tiny muted ellipsis">{c.desc}</div>
                <div className="progress"><i style={{ width: `${Math.min(100, (progress / c.threshold) * 100)}%` }} /></div>
                <div className="rowflex" style={{ justifyContent: 'space-between', gap: 10 }}>
                  <span className="col-reward ellipsis">{c.rewardLabel}</span>
                  {claimed ? (
                    <span className="tag gold">수령 완료</span>
                  ) : done ? (
                    <button
                      className="btn tiny-btn primary"
                      onClick={() => {
                        const r = claimCollection(state, c.id);
                        if (r.ok) { set(r.state); toast(`보상 수령 — ${c.title}`); }
                        else toast('수령할 수 없습니다.', true);
                      }}
                      data-testid={`claim-${c.id}`}
                    >
                      보상 받기
                    </button>
                  ) : (
                    <span className="tag">진행 중</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
        {list.length === 0 && <div className="small muted">이 종류의 컬렉션이 없습니다.</div>}
      </div>
    </div>
  );
}
