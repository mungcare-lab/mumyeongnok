import { useMemo } from 'react';
import { useStore } from '../store';
import { CHARACTER_BY_ID, CHARACTERS } from '../data/characters';
import { GRADE_META_BY } from '../data/config';
import { ownedCount } from '../engine/game';
import { autoParty, setParty } from '../engine/field';
import { combatProfile, partyContext, partyPower } from '../engine/power';
import { CardArt } from '../components/CardArt';

export function PartyScreen() {
  const { state, set, go, toast } = useStore();
  const size = state.battleSize ?? 3;
  const ctx = useMemo(() => partyContext(state, 5), [state]);
  const power = partyPower(state, size);
  const owned = Object.keys(state.cards)
    .map(Number)
    .filter((id) => ownedCount(state, id) > 0 && CHARACTER_BY_ID[id])
    .sort((a, b) => {
      const order = ['LR', 'UR', 'SSR', 'SR', 'R', 'N'];
      return order.indexOf(CHARACTER_BY_ID[a].grade) - order.indexOf(CHARACTER_BY_ID[b].grade)
        || CHARACTER_BY_ID[b].powerIndex - CHARACTER_BY_ID[a].powerIndex;
    });
  const party = state.party ?? [];

  const add = (id: number) => {
    if (party.includes(id)) { toast('이미 편성된 캐릭터입니다.', true); return; }
    if (party.length >= 5) { toast('군단은 최대 5인입니다.', true); return; }
    const next = setParty(state, [...party, id]);
    set(next);
    toast(`${CHARACTER_BY_ID[id].name} 편성`);
  };
  const remove = (id: number) => set(setParty(state, party.filter((x) => x !== id)));
  const changeSize = (n: 3 | 5) => {
    const next = { ...state, battleSize: n as 3 | 5, updatedAt: Date.now() };
    set(next);
    if ((state.party ?? []).length < n) toast(`${n}대${n} 출전에는 ${n}인이 필요합니다. 캐릭터를 더 편성하세요.`, true);
  };

  const preview = (id: number) => combatProfile(state, id);

  return (
    <div className="body two" data-testid="party">
      <div className="panel scroll" data-testid="party-left">
        <div className="panel-title">군단 편성 <span className="sub">최대 5인 · 3대3/5대5</span></div>
        <div className="rowflex" style={{ justifyContent: 'space-between' }}>
          <span className="tiny muted">출전 규모</span>
          <div className="chips">
            <button className={`chip ${size === 3 ? 'on' : ''}`} onClick={() => changeSize(3)} data-testid="size-3">3대3</button>
            <button className={`chip ${size === 5 ? 'on' : ''}`} onClick={() => changeSize(5)} data-testid="size-5">5대5</button>
          </div>
        </div>
        <div className="rowflex" style={{ justifyContent: 'space-between' }}>
          <span className="section-label">군단 전투력</span>
          <span className="gold num" style={{ fontFamily: 'var(--serif)', fontSize: 'var(--fs-xl)' }} data-testid="party-power">{power.toLocaleString()}</span>
        </div>
        <div className="progress"><i style={{ width: `${Math.min(100, (party.length / size) * 100)}%` }} /></div>
        <div className="tiny muted">편성 {party.length} / 5 · 출전 {Math.min(party.length, size)} / {size} · 앞 2인이 전열, 나머지는 후열</div>

        <div className="rule" />
        <div className="section-label">출전 슬롯</div>
        <div className="stack" style={{ gap: 6 }}>
          {[0, 1, 2, 3, 4].map((slot) => {
            const id = party[slot];
            const ch = id ? CHARACTER_BY_ID[id] : null;
            const active = slot < size;
            const profile = ch ? preview(ch.id) : null;
            return (
              <button
                key={slot}
                className={`row ${ch ? '' : 'muted'}`}
                style={{ background: active ? 'rgba(217,185,106,.08)' : 'rgba(10,24,20,.4)', border: '1px solid var(--panel-line)', borderRadius: 9, padding: 5, width: '100%', cursor: ch ? 'pointer' : 'default', color: 'inherit' }}
                onClick={() => ch && remove(ch.id)}
                data-testid={`slot-${slot}`}
              >
                <span className="tag" style={{ minWidth: 58, justifyContent: 'center' }}>{slot < 2 ? '전열' : '후열'} {slot + 1}</span>
                {ch ? (
                  <>
                    <div className="card" style={{ width: 'clamp(28px,5vh,44px)', flex: '0 0 auto', cursor: 'pointer' }}>
                      <div className="card-art"><CardArt ch={ch} /></div>
                      <div className="card-shade" />
                    </div>
                    <div className="grow" style={{ textAlign: 'left' }}>
                      <div style={{ fontFamily: 'var(--serif)', fontSize: 'var(--fs-md)' }}>{ch.name} <span className="tiny" style={{ color: GRADE_META_BY[ch.grade].color }}>{ch.grade}</span></div>
                      <div className="tiny muted">{ch.role} · {ch.attribute} · 전투력 {profile?.power.toLocaleString()}</div>
                    </div>
                    <span className="tag">{active ? '출전' : '대기'}</span>
                  </>
                ) : (
                  <>
                    <span className="grow" style={{ textAlign: 'left' }}>{active ? '비어 있음 — 캐릭터를 선택하세요' : '예비 슬롯 (5대5 확장)'}</span>
                    <span className="tag">＋</span>
                  </>
                )}
              </button>
            );
          })}
        </div>

        <div className="rowflex wrap" style={{ gap: 6 }}>
          <button className="btn tiny-btn primary" onClick={() => { set(autoParty(state, size)); toast('보유 카드로 자동 편성했습니다.'); }} data-testid="auto-party">자동 편성</button>
          <button className="btn tiny-btn ghost" onClick={() => { set(setParty(state, [])); toast('군단을 비웠습니다.'); }}>전체 해제</button>
          <button className="btn tiny-btn" onClick={() => go('field')}>필드로</button>
        </div>
        <div className="rule" />
        <div className="rowflex wrap" style={{ gap: 6 }}>
          <button className="btn tiny-btn" onClick={() => go('relics')}>유물 장착</button>
          <button className="btn tiny-btn" onClick={() => go('workshop')}>기억의 공방</button>
        </div>
        <div className="hint">군단 교체 시 시너지·팀 기여 효과가 즉시 재계산됩니다. 출전 인원이 부족하면 필드 전투에서 자동 편성을 제안합니다.</div>
      </div>

      <div className="panel scroll">
        <div className="rowflex" style={{ justifyContent: 'space-between' }}>
          <div className="section-label">보유 캐릭터 ({owned.length})</div>
          <span className="tiny muted">눌러서 편성 · 빈 슬롯부터 채움</span>
        </div>
        <div className="scroll-y" style={{ maxHeight: '38dvh' }}>
          <div className="card-grid">
            {owned.map((id) => {
              const ch = CHARACTER_BY_ID[id];
              const inParty = party.includes(id);
              return (
                <button key={id} className={`card ${inParty ? 'selected' : ''}`} onClick={() => inParty ? remove(id) : add(id)} data-testid={`owned-${id}`}>
                  <div className="card-art"><CardArt ch={ch} /></div>
                  <div className="card-shade" />
                  <div className="card-badge" style={{ color: GRADE_META_BY[ch.grade].color }}>{ch.grade}</div>
                  {inParty && <div className="card-count">편성</div>}
                  <div className="card-info">
                    <div className="card-name">{ch.name}</div>
                    <div className="card-meta">{ch.role}</div>
                  </div>
                </button>
              );
            })}
            {owned.length === 0 && <div className="small muted">보유 캐릭터가 없습니다. 소환에서 카드를 획득하세요.</div>}
          </div>
        </div>

        <div className="rule" />
        <div className="section-label">활성 시너지 · 팀 기여</div>
        <div className="two-col-list">
          {ctx.synergies.map((syn) => (
            <div className="notice-item" key={syn.id}>
              <div className="t">{syn.name}</div>
              <div className="d">{syn.desc}</div>
            </div>
          ))}
          {ctx.teamAuras.map((aura) => (
            <div className="notice-item" key={`${aura.ownerId}-${aura.name}`}>
              <div className="t">{aura.name}</div>
              <div className="d">{aura.desc} <span className="tiny muted">({CHARACTER_BY_ID[aura.ownerId]?.name})</span></div>
            </div>
          ))}
          {ctx.synergies.length === 0 && ctx.teamAuras.length === 0 && <div className="small muted">편성된 캐릭터가 없습니다.</div>}
        </div>
        <div className="rule" />
        <div className="section-label">군단 요약</div>
        <div className="kv"><span className="k">출전 인원</span><span className="v">{Math.min(party.length, size)} / {size}</span></div>
        <div className="kv"><span className="k">군단 전투력</span><span className="v gold">{power.toLocaleString()}</span></div>
        <div className="kv"><span className="k">속성 구성</span><span className="v">{ctx.party.map((c) => c.attribute).join(' · ') || '—'}</span></div>
        <div className="kv"><span className="k">전열 / 후열</span><span className="v">{Math.min(2, ctx.party.length)} / {Math.max(0, ctx.party.length - 2)}</span></div>
        <div className="tiny muted">동일 속성 2·3·5인, 혼합 속성(불+바람 등), 종족·역할·전열/후열 시너지가 실제 전투에 적용됩니다.</div>
      </div>
    </div>
  );
}
