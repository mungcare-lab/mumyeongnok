import { useStore } from '../store';
import { CHARACTERS, CHARACTER_BY_ID } from '../data/characters';
import { COLLECTIONS } from '../data/collections';
import { AWAKEN_STAT_PCT, GENESIS, GRADE_META_BY } from '../data/config';
import { bonusTotals, claimDailySupply, dailyAvailable, ownedDistinct, totalGradeDupes } from '../engine/game';
import { partyPower, partyChars, loadoutOf } from '../engine/power';
import { relicCount, totalRelicCount } from '../engine/relics';
import { BOSS_ZONE, HUNTS } from '../data/field';
import { bossInfo, bossUnlocked, explorationOf } from '../engine/field';
import { CardArt } from '../components/CardArt';
import { CardTile } from '../components/CardTile';

export function LobbyScreen() {
  const { state, set, go, toast, openModal } = useStore();

  const owned = Object.entries(state.cards)
    .map(([id, s]) => ({ ch: CHARACTER_BY_ID[Number(id)], s }))
    .filter((x) => x.ch && x.s.count > 0);
  const order = ['LR', 'UR', 'SSR', 'SR', 'R', 'N'];
  const best = [...owned].sort((a, b) => order.indexOf(a.ch.grade) - order.indexOf(b.ch.grade))[0];
  const featured = best?.ch ?? CHARACTER_BY_ID[48];
  const distinct = ownedDistinct(state);
  const bonuses = bonusTotals(state);
  const nextXp = [0, 40, 90, 160, 250, 360, 490, 640, 810, 1000][Math.min(9, state.account.level)] ?? 1000;
  const canDaily = dailyAvailable(state);
  const party = partyChars(state, state.battleSize ?? 3);
  const power = partyPower(state, state.battleSize ?? 3);
  const boss = bossInfo(state);
  const huntsTotal = Object.values(state.fieldProgress.hunts ?? {}).reduce((a, b) => a + b, 0);
  const craftCount = state.counters.crafts ?? 0;
  const equippedCount = Object.values(state.relicLoadouts ?? {}).reduce((a, slots) => a + slots.filter(Boolean).length, 0);
  const relicTotal = totalRelicCount(state);

  const quests = [
    { id: 'hunt', label: '필드에서 첫 사냥', done: huntsTotal > 0, hint: '초록빛 고대 숲 · 이끼 낀 숲길' },
    { id: 'relic', label: '유물 첫 획득', done: relicTotal > 0 || Object.keys(state.relicInventory).length > 0, hint: '사냥 드롭 · 보물상자' },
    { id: 'craft', label: '기억의 공방에서 첫 제작', done: craftCount > 0, hint: '재료를 모아 확정 제작' },
    { id: 'equip', label: '캐릭터에 유물 장착', done: equippedCount > 0, hint: '6슬롯 · 전투력 즉시 상승' },
    { id: 'elite', label: '정예 몬스터 2회 처치', done: bossUnlocked(state), hint: `현재 ${state.fieldProgress.eliteKills ?? 0}/2` },
    { id: 'boss', label: '필드 보스 처치', done: (state.fieldProgress.bossKills ?? 0) > 0, hint: boss.unlocked ? '뿌리 심장부 도전 가능' : '정예 처치 후 해금' },
  ];
  const nextQuest = quests.find((q) => !q.done);
  const doneCount = quests.filter((q) => q.done).length;

  return (
    <div className="body two" data-testid="lobby">
      <div className="panel scroll" data-testid="lobby-left">
        <div className="rowflex">
          <div style={{ width: 'clamp(38px,6.4vh,74px)', height: 'clamp(38px,6.4vh,74px)', borderRadius: '50%', border: '1px solid rgba(217,185,106,.5)', display: 'grid', placeItems: 'center', fontFamily: 'var(--serif)', fontSize: 'var(--fs-xl)' }}>
            {state.account.name.slice(0, 1)}
          </div>
          <div className="grow">
            <div style={{ fontFamily: 'var(--serif)', fontSize: 'var(--fs-xl)' }}>{state.account.name}</div>
            <div className="tiny muted">Lv.{state.account.level} · 결사 · 기록 {state.counters.summons}회 소환</div>
          </div>
          <button className="btn tiny-btn ghost" onClick={() => go('settings')}>설정</button>
        </div>
        <div>
          <div className="rowflex" style={{ justifyContent: 'space-between' }}>
            <span className="tiny muted">계정 레벨 {state.account.level}</span>
            <span className="tiny num gold">{state.account.xp} / {nextXp}</span>
          </div>
          <div className="progress" style={{ marginTop: 4 }}>
            <i style={{ width: `${Math.min(100, (state.account.xp / nextXp) * 100)}%` }} />
          </div>
          <div className="tiny muted" style={{ marginTop: 3 }}>
            {state.account.level >= 10 ? 'Lv.10 · 자동전투·자동사냥 해금됨(무료)' : `Lv.10에 자동전투·자동사냥 해금 (현재 Lv.${state.account.level})`}
          </div>
        </div>

        <div className="rule" />
        <div className="section-label">오늘의 기록</div>
        <div className="row">
          <span className="grow">일일 보급 (파편 3,000 · 소환권 5)</span>
          <button className="btn tiny-btn primary" disabled={!canDaily} onClick={() => {
            const r = claimDailySupply(state);
            if (r.ok) { set(r.state); toast('일일 보급을 받았습니다 — 오늘 10회 소환분'); }
            else toast('오늘은 이미 받았습니다.', true);
          }} data-testid="daily-supply">
            {canDaily ? '받기' : '완료'}
          </button>
        </div>
        <div className="row"><span className="grow">보유 카드</span><span className="num gold">{distinct} / 50</span></div>
        <div className="row"><span className="grow">도감 등록</span><span className="num gold">{state.collection.registered.length} / 50</span></div>
        <div className="row"><span className="grow">컬렉션 완성 보상</span><span className="num gold">{state.collection.claimed.length} / {COLLECTIONS.length}</span></div>

        <div className="rule" />
        <div className="section-label">성장 현황</div>
        <div className="protect-grid" style={{ gridTemplateColumns: 'repeat(2, minmax(0,1fr))' }}>
          <div className="protect-cell"><div className="k">군단 전투력</div><div className="v">{power.toLocaleString()}</div></div>
          <div className="protect-cell"><div className="k">유물</div><div className="v">{relicTotal}개 · 장착 {equippedCount}</div></div>
          <div className="protect-cell"><div className="k">탐험도</div><div className="v">{explorationOf(state)}%</div></div>
          <div className="protect-cell"><div className="k">보스 처치</div><div className="v">{state.fieldProgress.bossKills ?? 0}회</div></div>
        </div>
        <div className="rowflex wrap" style={{ gap: 6 }}>
          <button className="btn tiny-btn" onClick={() => go('field')}>필드</button>
          <button className="btn tiny-btn" onClick={() => go('party')}>군단</button>
          <button className="btn tiny-btn" onClick={() => go('workshop')}>공방</button>
          <button className="btn tiny-btn" onClick={() => go('relics')}>유물</button>
          <button className="btn tiny-btn" onClick={() => openModal('notice')}>공지</button>
        </div>
        <div className="rule" />
        <div className="tiny muted">영구 능력치(컬렉션) — 공 +{bonuses.stats.atk}% · 방 +{bonuses.stats.def}% · 체 +{bonuses.stats.hp}% · 치명 +{bonuses.stats.crit}</div>
        <div className="tiny muted">태초 천장 {state.pity.genesisFailStreak}/{GENESIS.pityThreshold} · 신격 중복 {totalGradeDupes(state, 'UR')}장</div>
        <div className="hint">공지는 상단 📜 아이콘으로 이동했습니다. 게스트 기록은 이 기기에 저장되며 계정 연동은 준비 중입니다.</div>
      </div>

      <div className="panel scroll">
        <div className="hero-wrap" style={{ minHeight: 'clamp(90px, 26vh, 340px)', flex: '0 0 auto' }}>
          <div className="hero-art">
            <div className="hero-portrait">
              <CardArt ch={featured} />
            </div>
          </div>
          <div className="hero-veil" />
          <div className="hero-caption">
            <div className="section-label">대표 캐릭터 · {featured.grade} {GRADE_META_BY[featured.grade].label}</div>
            <div className="hero-name">{featured.name}</div>
            <div className="hero-sub">{featured.job} · {featured.attribute} 속성 · {featured.position}</div>
            {best && (
              <div className="tiny muted" style={{ marginTop: 2 }}>
                보유 ×{best.s.count} · 각성 {best.s.stars}성 (+{AWAKEN_STAT_PCT[best.s.stars]}%)
              </div>
            )}
          </div>
          <div className="hero-actions">
            <button className="btn primary" onClick={() => go('summon')}>✧ 소환</button>
            <button className="btn" onClick={() => go('field')}>필드 사냥</button>
            <button className="btn ghost" onClick={() => go('party')}>군단 편성</button>
          </div>
        </div>

        <div className="two-col-list">
          <div className="notice-item">
            <div className="rowflex" style={{ justifyContent: 'space-between' }}>
              <div className="t">메인 퀘스트</div>
              <span className="tag gold">{doneCount}/{quests.length}</span>
            </div>
            {quests.map((q) => (
              <div key={q.id} className="row" style={{ padding: '2px 0', borderBottom: 'none', gap: 6 }}>
                <span style={{ color: q.done ? 'var(--ok)' : 'var(--muted)', width: 12, flex: '0 0 auto' }}>{q.done ? '✓' : '·'}</span>
                <span className="grow ellipsis" style={{ color: q.done ? 'var(--muted)' : 'var(--paper)' }}>{q.label}</span>
              </div>
            ))}
            {nextQuest && (
              <button
                className="btn tiny-btn primary wide"
                onClick={() => {
                  if (nextQuest.id === 'craft') go('workshop');
                  else if (nextQuest.id === 'equip') go('relics');
                  else go('field');
                }}
                data-testid="next-quest"
              >
                다음 — {nextQuest.label} →
              </button>
            )}
          </div>

          <div className="notice-item">
            <div className="t">필드 사냥</div>
            <div className="d">초록빛 고대 숲 · 사냥터 {HUNTS.length}곳 · 탐험도 {explorationOf(state)}%</div>
            <div className="rowflex" style={{ justifyContent: 'space-between' }}>
              <span className="tiny muted">군단 {party.length}인 전투력</span>
              <span className="tiny gold num">{power.toLocaleString()}</span>
            </div>
            <div className="rowflex wrap" style={{ gap: 6 }}>
              {HUNTS.map((h) => (
                <button key={h.id} className="btn tiny-btn" onClick={() => go('field')}>{h.difficulty}</button>
              ))}
            </div>
          </div>

          <div className="notice-item">
            <div className="t">필드 보스 · {BOSS_ZONE.name}</div>
            <div className="d">{boss.monster.name.split(' · ')[0]} · 처치 {boss.kills}회 {boss.bestRounds ? `· 최단 ${boss.bestRounds}R` : ''}</div>
            <div className="rowflex" style={{ justifyContent: 'space-between' }}>
              <span className={`tag ${boss.unlocked ? 'gold' : ''}`}>{boss.unlocked ? '출현 조건 충족' : `정예 ${boss.eliteKills}/2`}</span>
              <button className="btn tiny-btn primary" disabled={!boss.unlocked} onClick={() => go('field')}>도전</button>
            </div>
          </div>

          <div className="notice-item">
            <div className="t">던전 · 콘텐츠</div>
            <div className="d">스토리 던전은 5단계 예정입니다. 현재는 필드 사냥·필드 보스·기억의 공방을 무료로 플레이할 수 있습니다.</div>
            <div className="rowflex wrap" style={{ gap: 6 }}>
              <button className="btn tiny-btn" onClick={() => go('workshop')}>기억의 공방</button>
              <button className="btn tiny-btn ghost" onClick={() => openModal('probability')}>확률 안내</button>
            </div>
          </div>
        </div>

        <div className="rule" />
        <div className="rowflex" style={{ justifyContent: 'space-between' }}>
          <span className="section-label">보유 카드</span>
          <button className="btn tiny-btn ghost" onClick={() => go('codex')}>도감</button>
        </div>
        <div className="rowflex wrap" style={{ gap: 6 }}>
          {owned.slice(0, 8).map(({ ch, s }) => (
            <button key={ch.id} className="card" style={{ width: 'clamp(44px, 8.4vh, 88px)' }} onClick={() => go('detail', ch.id)}>
              <div className="card-art"><CardArt ch={ch} /></div>
              <div className="card-shade" />
              <div className="card-count" style={{ fontSize: 9 }}>×{s.count}</div>
            </button>
          ))}
          {owned.length === 0 && <div className="small muted">아직 기록된 카드가 없습니다. 소환에서 첫 기억을 불러오세요.</div>}
        </div>
      </div>
    </div>
  );
}
