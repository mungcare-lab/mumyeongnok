import { useMemo, useState } from 'react';
import { useStore } from '../store';
import { GRADES } from '../data/characters';
import { GRADE_META_BY } from '../data/config';
import { MATERIALS, MATERIAL_BY_ID } from '../data/materials';
import { RELIC_BY_ID, RELIC_SETS, RELIC_SLOTS, RELICS, type RelicDef } from '../data/relics';
import { canCraft, craftRelic, craftableRelics, materialCount, missingForCraft, relicCount } from '../engine/relics';
import { materialSources } from '../engine/field';
import { errorText } from '../store';

export function WorkshopScreen() {
  const { state, set, go, toast, setFocusHunt } = useStore();
  const [grade, setGrade] = useState<string>('ALL');
  const [selectedId, setSelectedId] = useState<string>(RELICS[0].id);
  const [matOpen, setMatOpen] = useState(true);

  const list = useMemo(() => RELICS.filter((r) => grade === 'ALL' || r.grade === grade), [grade]);
  const selected = RELIC_BY_ID[selectedId] ?? RELICS[0];
  const craftable = craftableRelics(state);
  const missing = missingForCraft(state, selected);
  const setInfo = RELIC_SETS.find((s) => s.id === selected.set);
  const sources = (matId: string) => materialSources(matId);

  const doCraft = () => {
    const r = craftRelic(state, selected.id, Date.now());
    if (!r.ok) { toast(errorText(r.error), true); return; }
    set(r.state);
    toast(`${selected.name} 제작 완료 — 유물 도감에 등록되었습니다.`);
  };

  const gotoSource = (matId: string) => {
    const src = sources(matId);
    const huntId = src.hunts[0]?.id ?? src.nodes[0]?.id;
    if (huntId) {
      setFocusHunt(huntId.startsWith('node_') ? 'hunt_normal' : huntId);
      toast(`${MATERIAL_BY_ID[matId]?.name} 획득처 — ${src.hunts[0]?.name ?? src.nodes[0]?.name ?? '필드'}로 이동합니다.`);
    }
    go('field');
  };

  return (
    <div className="body two" data-testid="workshop">
      <div className="panel scroll" data-testid="workshop-left">
        <div className="panel-title">기억의 공방 <span className="sub">V6.2 · 확정 제작</span></div>
        <div className="rowflex" style={{ justifyContent: 'space-between' }}>
          <span className="tiny muted">제작 가능</span>
          <span className="tag gold">{craftable.length} / {RELICS.length}종</span>
        </div>
        <div className="chips">
          <button className={`chip ${grade === 'ALL' ? 'on' : ''}`} onClick={() => setGrade('ALL')}>전체</button>
          {GRADES.map((g) => (
            <button key={g} className={`chip ${grade === g ? 'on' : ''}`} onClick={() => setGrade(g)} style={grade === g ? {} : { color: GRADE_META_BY[g].color }}>{g}</button>
          ))}
        </div>
        <div className="rule" />
        <div className="scroll-y stack" style={{ gap: 4 }}>
          {list.map((r) => {
            const can = canCraft(state, r);
            const owned = relicCount(state, r.id);
            return (
              <button
                key={r.id}
                className={`row ${selectedId === r.id ? 'selected' : ''}`}
                style={{ width: '100%', border: '1px solid var(--panel-line)', borderRadius: 8, background: selectedId === r.id ? 'rgba(217,185,106,.12)' : 'rgba(10,24,20,.5)', cursor: 'pointer', color: 'inherit', textAlign: 'left' }}
                onClick={() => setSelectedId(r.id)}
                data-testid={`relic-${r.id}`}
              >
                <span className="monster-glyph" style={{ color: GRADE_META_BY[r.grade].color }}>{r.glyph}</span>
                <span className="grow">
                  <span style={{ fontFamily: 'var(--serif)' }}>{r.name}</span>
                  <span className="tiny muted"> · {RELIC_SLOTS[r.slot].name}</span>
                </span>
                <span className="tag" style={{ color: GRADE_META_BY[r.grade].color }}>{r.grade}</span>
                {owned > 0 && <span className="tag">보유 {owned}</span>}
                <span className={`tag ${can ? 'green' : ''}`}>{can ? '제작 가능' : '재료 부족'}</span>
              </button>
            );
          })}
        </div>
        <div className="hint">모든 등급(N~LR)을 제작할 수 있습니다. 제작은 재료·골드가 충족되면 확정 성공하며 실패로 재료가 사라지지 않습니다.</div>
      </div>

      <div className="panel scroll">
        <div className="rowflex" style={{ justifyContent: 'space-between', flexWrap: 'wrap' }}>
          <div>
            <div className="section-label">{RELIC_SLOTS[selected.slot].name} 유물 · {selected.grade}</div>
            <div style={{ fontFamily: 'var(--serif)', fontSize: 'var(--fs-xl)', color: GRADE_META_BY[selected.grade].color }}>{selected.glyph} {selected.name}</div>
          </div>
          <button className="btn tiny-btn primary" disabled={!canCraft(state, selected)} onClick={doCraft} data-testid="craft">
            {missing.length ? `재료 부족 (${missing.length})` : `제작 · ${selected.craft.gold.toLocaleString()} 골드`}
          </button>
        </div>
        <div className="tiny muted">{selected.lore}</div>
        <div className="rowflex wrap" style={{ gap: 4 }}>
          <span className="tag">{RELIC_SLOTS[selected.slot].name}</span>
          <span className="tag" style={{ color: GRADE_META_BY[selected.grade].color }}>{selected.grade}</span>
          <span className="tag">세트 · {setInfo?.name}</span>
          <span className="tag">보유 {relicCount(state, selected.id)}</span>
        </div>

        <div className="section-label">기본 능력치</div>
        <div className="rowflex wrap" style={{ gap: 4 }}>
          {Object.entries(selected.stats).map(([k, v]) => (
            <span className="tag gold" key={k}>{statLabel(k)} +{v}{k.endsWith('Pct') || k === 'healBoost' ? '%' : ''}</span>
          ))}
        </div>
        {selected.effects.length > 0 && (
          <>
            <div className="section-label">고유 효과</div>
            {selected.effects.map((e) => <div className="tiny" key={e.kind + e.value}>· {e.desc}</div>)}
          </>
        )}
        <div className="section-label">세트 효과</div>
        {setInfo?.bonuses.map((b) => (
          <div className="tiny" key={b.pieces} style={{ color: b.pieces === 2 ? 'var(--text)' : 'var(--muted)' }}>{b.pieces}세트 — {b.desc}</div>
        ))}

        <div className="rule" />
        <div className="section-label">제작 재료</div>
        <table className="tbl">
          <thead><tr><th>재료</th><th>필요</th><th>보유</th><th>획득처</th></tr></thead>
          <tbody>
            {selected.craft.materials.map((c) => {
              const have = materialCount(state, c.material);
              const src = sources(c.material);
              return (
                <tr key={c.material}>
                  <td>{MATERIAL_BY_ID[c.material]?.name ?? c.material}</td>
                  <td className="num">{c.qty}</td>
                  <td className={`num ${have < c.qty ? 'danger' : 'gold'}`}>{have}</td>
                  <td>
                    <button className="btn tiny-btn ghost" onClick={() => gotoSource(c.material)} title={src.hunts.map((h) => h.name).join(', ')}>
                      {src.hunts[0]?.name ?? src.nodes[0]?.name ?? '필드'}
                    </button>
                  </td>
                </tr>
              );
            })}
            <tr><td>골드</td><td className="num">{selected.craft.gold.toLocaleString()}</td><td className={`num ${state.currencies.gold < selected.craft.gold ? 'danger' : 'gold'}`}>{state.currencies.gold.toLocaleString()}</td><td /></tr>
          </tbody>
        </table>
        {missing.length > 0 && (
          <div className="hint">
            부족: {missing.map((m) => m.material === 'gold' ? `골드 ${(m.need - m.have).toLocaleString()}` : `${MATERIAL_BY_ID[m.material]?.name} ${m.need - m.have}개`).join(' · ')}
          </div>
        )}

        <div className="rule" />
        <div className="rowflex" style={{ justifyContent: 'space-between' }}>
          <button className="section-label" onClick={() => setMatOpen(!matOpen)} style={{ background: 'none', border: 'none', color: 'var(--gold)', cursor: 'pointer' }}>재료 인벤토리 ({Object.keys(state.materialInventory).length}종) {matOpen ? '▾' : '▸'}</button>
          <button className="btn tiny-btn ghost" onClick={() => go('field')}>필드로</button>
        </div>
        {matOpen && (
          <div className="two-col-list">
            {MATERIALS.map((m) => {
              const count = materialCount(state, m.id);
              return (
                <div className="kv" key={m.id}>
                  <span className="k"><span style={{ color: GRADE_META_BY[m.grade].color }}>{m.grade}</span> {m.name}</span>
                  <span className={`v ${count > 0 ? 'gold' : 'muted'}`}>{count}</span>
                </div>
              );
            })}
          </div>
        )}
        <div className="rule" />
        <div className="section-label">제작 기록</div>
        <div className="kv"><span className="k">누적 제작</span><span className="v">{state.counters.crafts ?? 0}회</span></div>
        <div className="kv"><span className="k">유물 도감</span><span className="v">{state.relicCodex.length} / {RELICS.length}종</span></div>
        <div className="tiny muted">유물 강화·분해·재료 가공은 4단계(MVP)에서 구현 예정이며, 현재 확률·비용을 공개하지 않습니다.</div>
        <div className="rowflex wrap" style={{ gap: 6 }}>
          <button className="btn tiny-btn" onClick={() => go('relics')}>유물 장착</button>
          <button className="btn tiny-btn" onClick={() => go('party')}>군단 편성</button>
        </div>
      </div>
    </div>
  );
}

function statLabel(key: string): string {
  const map: Record<string, string> = {
    atkPct: '공격력', defPct: '방어력', hpPct: '최대 체력', spdPct: '행동 속도',
    crit: '치명타 확률', critDmg: '치명타 피해', acc: '명중', eva: '회피', effHit: '상태이상 적중', effRes: '상태이상 저항', healBoost: '회복 효과',
  };
  return map[key] ?? key;
}
