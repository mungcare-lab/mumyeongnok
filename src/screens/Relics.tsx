import { useMemo, useState } from 'react';
import { useStore } from '../store';
import { CHARACTER_BY_ID } from '../data/characters';
import { GRADE_META_BY } from '../data/config';
import { RELIC_BY_ID, RELIC_SLOTS, RELICS, type RelicDef } from '../data/relics';
import { autoEquip, compareEquip, equipRelic, freeRelicCount, loadoutOf, equippedOn, relicSummary } from '../engine/relics';
import { combatProfile } from '../engine/power';
import { ownedCount } from '../engine/game';
import { CardArt } from '../components/CardArt';

export function RelicsScreen() {
  const { state, set, go, toast } = useStore();
  const owned = Object.keys(state.cards)
    .map(Number)
    .filter((id) => ownedCount(state, id) > 0 && CHARACTER_BY_ID[id]);
  const [charId, setCharId] = useState<number>(state.party?.[0] ?? owned[0] ?? 1);
  const [slot, setSlot] = useState(0);
  const [previewId, setPreviewId] = useState<string | null>(null);

  const ch = CHARACTER_BY_ID[charId];
  const loadout = loadoutOf(state, charId);
  const summary = relicSummary(loadout);
  const profile = useMemo(() => combatProfile(state, charId), [state, charId]);
  const slotRelics = RELICS.filter((r) => r.slot === slot && freeRelicCount(state, r.id) > 0);
  const preview = previewId ? RELIC_BY_ID[previewId] : null;
  const compare = preview ? compareEquip(state, charId, slot, preview.id) : null;

  const equip = (relic: RelicDef | null) => {
    const r = equipRelic(state, charId, slot, relic?.id ?? null, Date.now());
    if (!r.ok) { toast(r.error === 'WRONG_SLOT' ? '슬롯이 다른 유물입니다.' : '장착할 수 없습니다.', true); return; }
    set(r.state);
    setPreviewId(null);
    toast(relic ? `${relic.name} 장착 — 전투력이 바뀌었습니다.` : '유물을 해제했습니다.');
  };

  if (!ch) {
    return <div className="panel"><div className="panel-title">유물 장착</div><div className="small muted">보유 캐릭터가 없습니다. 소환으로 카드를 획득하세요.</div></div>;
  }

  return (
    <div className="body two" data-testid="relics">
      <div className="panel scroll" data-testid="relics-left">
        <div className="panel-title">유물 장착 <span className="sub">캐릭터당 6슬롯</span></div>
        <div className="rowflex" style={{ gap: 6 }}>
          <div className="card" style={{ width: 'clamp(54px,10vh,86px)', flex: '0 0 auto' }}>
            <div className="card-art"><CardArt ch={ch} /></div>
            <div className="card-shade" />
          </div>
          <div className="grow">
            <div style={{ fontFamily: 'var(--serif)', fontSize: 'var(--fs-lg)' }}>{ch.name} <span style={{ color: GRADE_META_BY[ch.grade].color, fontSize: 'var(--fs-sm)' }}>{ch.grade}</span></div>
            <div className="tiny muted">{ch.role} · {ch.attribute} · {ch.position}</div>
            <div className="tiny gold">전투력 {profile.power.toLocaleString()} · 장착 {summary.slotFilled}/6</div>
          </div>
          <button className="btn tiny-btn" onClick={() => { set(autoEquip(state, charId)); toast('역할에 맞는 유물을 자동 장착했습니다.'); }} data-testid="auto-equip">자동 장착</button>
        </div>

        <div className="rowflex wrap" style={{ gap: 4 }}>
          {owned.slice(0, 12).map((id) => {
            const c = CHARACTER_BY_ID[id];
            return (
              <button key={id} className={`chip ${charId === id ? 'on' : ''}`} onClick={() => { setCharId(id); setPreviewId(null); }} data-testid={`char-${id}`}>
                {c.name}
              </button>
            );
          })}
        </div>

        <div className="rule" />
        <div className="section-label">슬롯</div>
        <div className="stack" style={{ gap: 4 }}>
          {RELIC_SLOTS.map((s) => {
            const id = loadout[s.index];
            const relic = id ? RELIC_BY_ID[id] : null;
            return (
              <button
                key={s.index}
                className={`row ${slot === s.index ? 'selected' : ''}`}
                style={{ width: '100%', border: '1px solid var(--panel-line)', borderRadius: 8, background: slot === s.index ? 'rgba(217,185,106,.12)' : 'rgba(10,24,20,.5)', cursor: 'pointer', color: 'inherit', textAlign: 'left' }}
                onClick={() => { setSlot(s.index); setPreviewId(null); }}
                data-testid={`slot-btn-${s.index}`}
              >
                <span className="tag" style={{ minWidth: 62, justifyContent: 'center' }}>{s.glyph} {s.name}</span>
                {relic ? (
                  <>
                    <span className="grow" style={{ fontFamily: 'var(--serif)' }}>{relic.name}</span>
                    <span className="tag" style={{ color: GRADE_META_BY[relic.grade].color }}>{relic.grade}</span>
                    <span className="tag" onClick={(e) => { e.stopPropagation(); equip(null); }}>해제</span>
                  </>
                ) : (
                  <span className="grow tiny muted">비어 있음 — {s.desc}</span>
                )}
              </button>
            );
          })}
        </div>

        <div className="rule" />
        <div className="section-label">장착 효과</div>
        <div className="rowflex wrap" style={{ gap: 4 }}>
          {Object.entries(summary.stats).map(([k, v]) => (
            <span className="tag gold" key={k}>{k} +{Number(v)}</span>
          ))}
          {summary.parts.length === 0 && <span className="tiny muted">장착된 유물이 없습니다.</span>}
        </div>
        {summary.setActive.length > 0 && <div className="tiny gold">세트: {summary.setActive.join(' · ')}</div>}
        <div className="tiny muted">유물 하나를 여러 캐릭터가 동시에 쓸 수 없습니다. 장착·해제는 무료이며 카드 일러스트는 변하지 않습니다.</div>
        <div className="rowflex wrap" style={{ gap: 6 }}>
          <button className="btn tiny-btn" onClick={() => go('workshop')}>기억의 공방</button>
          <button className="btn tiny-btn" onClick={() => go('party')}>군단 편성</button>
        </div>
      </div>

      <div className="panel scroll">
        <div className="rowflex" style={{ justifyContent: 'space-between' }}>
          <div className="section-label">{RELIC_SLOTS[slot].name} 슬롯 유물 ({slotRelics.length})</div>
          {loadout[slot] && <button className="btn tiny-btn ghost" onClick={() => equip(null)}>현재 장착 해제</button>}
        </div>
        <div className="two-col-list">
          {slotRelics.map((r) => {
            const usedBy = equippedOn(state, r.id);
            return (
              <button
                key={r.id}
                className={`notice-item ${previewId === r.id ? 'done' : ''}`}
                style={{ textAlign: 'left', cursor: 'pointer', color: 'inherit', borderColor: previewId === r.id ? 'var(--gold)' : undefined }}
                onClick={() => setPreviewId(r.id)}
                data-testid={`relic-opt-${r.id}`}
              >
                <div className="rowflex" style={{ justifyContent: 'space-between' }}>
                  <div className="t">{r.glyph} {r.name}</div>
                  <span className="tag" style={{ color: GRADE_META_BY[r.grade].color }}>{r.grade}</span>
                </div>
                <div className="d">{r.effects.map((e) => e.desc).join(' · ') || '기본 능력치'}</div>
                <div className="tiny muted">{usedBy && usedBy !== charId ? `${CHARACTER_BY_ID[usedBy]?.name} 장착 중` : `보유 ${freeRelicCount(state, r.id)}`}</div>
              </button>
            );
          })}
          {slotRelics.length === 0 && <div className="small muted">이 슬롯에 장착 가능한 유물이 없습니다. 사냥·보물상자·공방 제작으로 획득하세요.</div>}
        </div>

        {preview && compare && (
          <>
            <div className="rule" />
            <div className="section-label">장착 전후 비교 — {preview.name}</div>
            <table className="tbl">
              <thead><tr><th>능력치</th><th>현재</th><th>장착 후</th><th>차이</th></tr></thead>
              <tbody>
                {[
                  ['전투력', compare.before.power, compare.after.power, compare.delta.power],
                  ['공격력', compare.before.stats.atk, compare.after.stats.atk, compare.delta.atk],
                  ['방어력', compare.before.stats.def, compare.after.stats.def, compare.delta.def],
                  ['최대 체력', compare.before.stats.hp, compare.after.stats.hp, compare.delta.hp],
                  ['행동 속도', compare.before.stats.spd, compare.after.stats.spd, compare.delta.spd],
                ].map(([label, before, after, delta]) => (
                  <tr key={String(label)}>
                    <td>{label}</td>
                    <td className="num">{Number(before).toLocaleString()}</td>
                    <td className="num">{Number(after).toLocaleString()}</td>
                    <td className={`num ${Number(delta) > 0 ? 'gold' : Number(delta) < 0 ? 'danger' : 'muted'}`}>{Number(delta) > 0 ? '+' : ''}{Number(delta).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="tiny muted">{preview.lore}</div>
            <div className="rowflex wrap" style={{ gap: 6 }}>
              <button className="btn primary" onClick={() => equip(preview)} data-testid="equip-relic">장착</button>
              <button className="btn ghost" onClick={() => setPreviewId(null)}>취소</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
