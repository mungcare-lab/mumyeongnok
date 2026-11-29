import { useStore } from '../store';
import { CHARACTERS, CHARACTER_BY_ID } from '../data/characters';
import { COLLECTIONS, COLLECTION_BY_ID } from '../data/collections';
import { AWAKEN_STAT_PCT, GENESIS, GRADE_META_BY } from '../data/config';
import { bonusTotals, claimDailySupply, dailyAvailable, ownedDistinct, totalGradeDupes } from '../engine/game';
import { CardArt } from '../components/CardArt';
import { CardTile } from '../components/CardTile';

export function LobbyScreen() {
  const { state, set, go, toast } = useStore();

  const owned = Object.entries(state.cards)
    .map(([id, s]) => ({ ch: CHARACTER_BY_ID[Number(id)], s }))
    .filter((x) => x.ch && x.s.count > 0);
  const best = owned.sort((a, b) => {
    const order = ['LR', 'UR', 'SSR', 'SR', 'R', 'N'];
    return order.indexOf(a.ch.grade) - order.indexOf(b.ch.grade);
  })[0];
  const featured = best?.ch ?? CHARACTER_BY_ID[48];
  const distinct = ownedDistinct(state);
  const bonuses = bonusTotals(state);
  const claimed = state.collection.claimed.length;
  const nextXp = [0, 40, 90, 160, 250, 360, 490, 640, 810, 1000][Math.min(9, state.account.level)] ?? 1000;
  const canDaily = dailyAvailable(state);

  return (
    <div className="body">
      <div className="panel scroll">
        <div className="rowflex">
          <div style={{ width: 74, height: 74, borderRadius: '50%', border: '1px solid rgba(217,185,106,.5)', display: 'grid', placeItems: 'center', fontFamily: 'var(--serif)', fontSize: 30 }}>
            {state.account.name.slice(0, 1)}
          </div>
          <div className="grow">
            <div style={{ fontFamily: 'var(--serif)', fontSize: 30 }}>{state.account.name}</div>
            <div className="tiny muted">Lv.{state.account.level} · 결사 · 기록 {state.counters.summons}회 소환</div>
          </div>
        </div>
        <div>
          <div className="rowflex" style={{ justifyContent: 'space-between', fontSize: 14, color: 'var(--muted)' }}>
            <span>계정 레벨 {state.account.level}</span>
            <span className="num">
              {state.account.xp} / {nextXp}
            </span>
          </div>
          <div className="progress" style={{ marginTop: 8 }}>
            <i style={{ width: `${Math.min(100, (state.account.xp / nextXp) * 100)}%` }} />
          </div>
          <div className="tiny muted" style={{ marginTop: 8 }}>
            Lv.10에 자동전투·자동퀘스트가 무료로 열립니다 (3단계 이후 구현)
          </div>
        </div>

        <div className="rule" />
        <div className="section-label">오늘의 기록</div>
        <div className="row">
          <span className="grow">일일 보급 (파편 3,000 · 소환권 5)</span>
          <button className="btn tiny-btn primary" disabled={!canDaily} onClick={() => {
            const r = claimDailySupply(state);
            if (r.ok) {
              set(r.state);
              toast('일일 보급을 받았습니다 — 오늘 10회 소환분');
            } else toast('오늘은 이미 받았습니다.', true);
          }}>
            {canDaily ? '받기' : '완료'}
          </button>
        </div>
        <div className="row">
          <span className="grow">보유 카드</span>
          <span className="num gold">{distinct} / 50</span>
        </div>
        <div className="row">
          <span className="grow">도감 등록</span>
          <span className="num gold">{state.collection.registered.length} / 50</span>
        </div>
        <div className="row">
          <span className="grow">컬렉션 완성 보상</span>
          <span className="num gold">{claimed} / {COLLECTIONS.length}</span>
        </div>

        <div className="rule" />
        <div className="section-label">보유 카드</div>
        <div className="rowflex wrap" style={{ gap: 10 }}>
          {owned.slice(0, 8).map(({ ch, s }) => (
            <button key={ch.id} className="card" style={{ width: 88 }} onClick={() => go('detail', ch.id)}>
              <div className="card-art"><CardArt ch={ch} /></div>
              <div className="card-shade" />
              <div className="card-count" style={{ fontSize: 11 }}>×{s.count}</div>
            </button>
          ))}
          {owned.length === 0 && <div className="small muted">아직 기록된 카드가 없습니다. 소환에서 첫 기억을 불러오세요.</div>}
        </div>
        <div className="rule" />
        <div className="stack" style={{ gap: 8 }}>
          <div className="rowflex" style={{ justifyContent: 'space-between' }}>
            <span className="tiny muted">영구 능력치 (컬렉션)</span>
            <span className="tiny gold">
              공 +{bonuses.stats.atk}% · 방 +{bonuses.stats.def}% · 체 +{bonuses.stats.hp}%
            </span>
          </div>
          <div className="rowflex" style={{ justifyContent: 'space-between' }}>
            <span className="tiny muted">치명/저항/속도/회피</span>
            <span className="tiny gold">
              +{bonuses.stats.crit} / +{bonuses.stats.eff_res} / +{bonuses.stats.spd} / +{bonuses.stats.eva}
            </span>
          </div>
        </div>
      </div>

      <div className="panel flush" style={{ overflow: 'hidden', padding: 0 }}>
        <div className="hero-wrap" style={{ height: '100%', border: 'none', borderRadius: 20 }}>
          <div className="hero-art">
            <div className="hero-portrait">
              <CardArt ch={featured} />
            </div>
          </div>
          <div className="hero-veil" />
          <div className="hero-caption">
            <div className="section-label">대표 캐릭터 · {featured.grade} {GRADE_META_BY[featured.grade].label}</div>
            <div className="hero-name">{featured.name}</div>
            <div className="hero-sub">
              {featured.job} · {featured.attribute} 속성 · {featured.position}
            </div>
            {best && (
              <div className="tiny muted" style={{ marginTop: 8 }}>
                보유 ×{best.s.count} · 각성 {best.s.stars}성 (+{AWAKEN_STAT_PCT[best.s.stars]}%)
              </div>
            )}
          </div>
          <div className="hero-actions">
            <button className="btn primary" onClick={() => go('summon')}>✧ 소환</button>
            <button className="btn" onClick={() => go('fusion')}>합성</button>
            <button className="btn ghost" onClick={() => go('collection')}>컬렉션</button>
          </div>
        </div>
      </div>

      <div className="panel scroll">
        <div className="panel-title">진행 중 <span className="sub">세계관 · 이음</span></div>
        <div className="rule" />
        <div className="row">
          <span className="grow">세계관 「이음」</span>
          <span className="gold">기억의 직조망</span>
        </div>
        <div className="row">
          <span className="grow">봉합사 — 잊힌 이름 잇기</span>
          <span className="num">{state.counters.summons}회</span>
        </div>
        <div className="row">
          <span className="grow">태초 천장</span>
          <span className="num gold">
            {state.pity.genesisFailStreak} / {GENESIS.pityThreshold}
          </span>
        </div>
        <div className="row">
          <span className="grow">신격 중복 재료</span>
          <span className="num">{totalGradeDupes(state, 'UR')}장</span>
        </div>
        <div className="rule" />
        <div className="section-label">공지</div>
        <div className="stack" style={{ gap: 10 }}>
          <div className="hint">태초 등급은 소환되지 않습니다. 신격 중복 카드 4장의 봉합 의식(성공 10%, 15회 연속 실패 시 16번째 확정)으로만 획득합니다.</div>
          <div className="hint">최초 획득 카드 1장은 모든 등급에서 영구 보호됩니다. 합성·각성 재료로는 두 번째 카드부터 쓰입니다.</div>
          <div className="hint">확률형 아이템 확률은 소환 화면과 설정 · 확률 안내에 백분율로 공개됩니다.</div>
          {state.collection.claimed.length > 0 && (
            <div className="hint">획득한 칭호: {COLLECTION_BY_ID[state.collection.claimed[0]] ? bonusTotals(state).titles.join(' · ') : '—'}</div>
          )}
        </div>
        <div className="rule" />
        <div className="rowflex" style={{ justifyContent: 'space-between' }}>
          <span className="tiny muted">빠른 이동</span>
          <div className="rowflex" style={{ gap: 8 }}>
            <button className="btn tiny-btn" onClick={() => go('genesis')}>태초 합성</button>
            <button className="btn tiny-btn" onClick={() => go('settings')}>확률</button>
          </div>
        </div>
      </div>
    </div>
  );
}
