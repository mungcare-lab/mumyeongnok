import { useMemo, useRef, useState } from 'react';
import { useStore } from '../store';
import { CHARACTER_BY_ID } from '../data/characters';
import { GRADE_META, GRADE_META_BY, SUMMON_COST } from '../data/config';
import { createRandom, randomSeed } from '../engine/rng';
import { summon, toggleSetting, type SummonResult } from '../engine/game';
import { CardArt } from '../components/CardArt';
import { ATTRIBUTE_META } from '../components/CardTile';
import { ProbabilityTable } from '../components/CardTile';

export function SummonScreen() {
  const { state, set, apply, go, toast } = useStore();
  const rng = useMemo(() => createRandom(randomSeed()), []);
  const [results, setResults] = useState<SummonResult[] | null>(null);
  const [phase, setPhase] = useState<'idle' | 'reveal'>('idle');
  const [historyOpen, setHistoryOpen] = useState(false);
  const lastSource = useRef<'single' | 'ten' | 'free'>('single');

  const doSummon = (count: 1 | 10, free = false) => {
    const r = summon(state, count, rng, { free });
    if (!r.ok) {
      toast(r.error === 'NOT_ENOUGH_CURRENCY' ? '파편과 소환권이 부족합니다.' : '이미 무료 소환을 사용했습니다.', true);
      return;
    }
    lastSource.current = free ? 'free' : count === 1 ? 'single' : 'ten';
    set(r.state);
    if (state.settings.skipSummonAnim) {
      setResults(r.data.results);
      setPhase('reveal');
    } else {
      setResults(r.data.results);
      setPhase('reveal');
    }
  };

  const recent = state.logs.summons.slice(0, 6);
  const cost1 = SUMMON_COST.single;
  const cost10 = SUMMON_COST.ten;
  const canFree = state.daily.lastFreeSummon !== new Date().toISOString().slice(0, 10);

  return (
    <div className="body">
      <div className="panel scroll">
        <div className="panel-title">
          획득 확률 <span className="sub">제8장 · 합계 100%</span>
        </div>
        <ProbabilityTable />
        <div className="rule" />
        <div className="hint">
          LR 태초는 소환 대상에서 제외됩니다(0%). 신격(UR) 중복 카드 4장의 봉합 의식으로만 획득합니다.
        </div>
        <div className="hint">
          결제 여부에 따른 비공개 확률 차등, 개인별 확률 조작은 하지 않습니다. 모든 수치는 고정 확률입니다.
        </div>
        <div className="rule" />
        <div className="section-label">무과금 공급</div>
        <div className="tiny muted">일일 보급 3,000 파편 + 소환권 5장 ≈ 하루 10회. 매일 로비에서 받을 수 있습니다.</div>
        <div className="row" style={{ fontSize: 15 }}>
          <span className="grow">1회 소환</span>
          <span className="num">파편 {cost1.shards} 또는 소환권 1</span>
        </div>
        <div className="row" style={{ fontSize: 15 }}>
          <span className="grow">10회 소환</span>
          <span className="num">파편 {cost10.shards.toLocaleString()} 또는 소환권 10</span>
        </div>
      </div>

      <div className="panel">
        <div className="panel-title">
          봉합의 제단 <span className="sub">흩어진 기억을 부른다</span>
        </div>
        <div style={{ flex: 1, minHeight: 'clamp(110px,28vh,420px)', position: 'relative', borderRadius: 18, border: '1px solid rgba(217,185,106,.25)', overflow: 'hidden', display: 'grid', placeItems: 'center', background: 'radial-gradient(600px 380px at 50% 50%, rgba(60,110,88,.4), rgba(6,16,13,.9))' }}>
          <div style={{ position: 'absolute', inset: '24px 120px', border: '1px solid rgba(217,185,106,.2)', borderRadius: '200px 200px 0 0' }} />
          <div className="altar" aria-hidden="true">
            <div className="altar-ring" />
            <div className="altar-ring second" />
            <div className="altar-card">✧</div>
            <div className="altar-caption">기억의 봉합</div>
          </div>
          <div style={{ textAlign: 'center', zIndex: 2 }}>
            <div style={{ fontFamily: 'var(--serif)', fontSize: 'var(--fs-xl)', color: 'var(--paper)' }}>
              {canFree ? '오늘의 무료 소환 1회' : '기억의 파편으로 소환'}
            </div>
            <div className="small muted" style={{ marginTop: 10 }}>
              연출 건너뛰기 {state.settings.skipSummonAnim ? '켜짐' : '꺼짐'} · 결과는 즉시 확인할 수 있습니다
            </div>
            <div className="rowflex" style={{ gap: 'clamp(4px,1vw,16px)', justifyContent: 'center', marginTop: 'clamp(8px,2.4vh,30px)', flexWrap: 'wrap' }}>
              <button className="btn primary" onClick={() => doSummon(10)} data-testid="summon-ten">
                ✧ 10회 소환
              </button>
              <button className="btn" onClick={() => doSummon(1)} data-testid="summon-one">
                1회 소환
              </button>
              <button className="btn ghost" onClick={() => doSummon(1, true)} disabled={!canFree} data-testid="summon-free">
                무료 소환
              </button>
            </div>
            <label className="rowflex" style={{ justifyContent: 'center', marginTop: 22, gap: 10 }}>
              <input
                type="checkbox"
                checked={state.settings.skipSummonAnim}
                onChange={(e) => set(toggleSetting(state, 'skipSummonAnim', e.target.checked))}
                style={{ width: 22, height: 22, accentColor: '#e3c489' }}
              />
              <span className="small">연출 건너뛰기</span>
            </label>
          </div>
        </div>
        <div className="rowflex" style={{ justifyContent: 'space-between' }}>
          <span className="tiny muted">보유 파편 {state.currencies.shards.toLocaleString()} · 소환권 {state.currencies.tickets}</span>
          <button className="btn tiny-btn ghost" onClick={() => setHistoryOpen(true)}>소환 기록</button>
        </div>
      </div>

      <div className="panel scroll">
        <div className="panel-title">최근 획득</div>
        <div className="rule" />
        {recent.length === 0 && <div className="small muted">아직 소환 기록이 없습니다.</div>}
        {recent.map((r) => {
          const ch = CHARACTER_BY_ID[r.charId];
          return (
            <div className="row" key={r.id} style={{ cursor: 'pointer' }} onClick={() => go('detail', ch.id)}>
              <span style={{ color: GRADE_META_BY[r.grade].color, width: 44 }}>{r.grade}</span>
              <span className="grow ellipsis">{ch.name}</span>
              {r.isNew ? <span className="tag gold" style={{ height: 24, fontSize: 12 }}>NEW</span> : <span className="tiny muted">중복</span>}
            </div>
          );
        })}
        <div className="rule" />
        <div className="section-label">태초 진척</div>
        <div className="tiny muted">천장 {state.pity.genesisFailStreak}/{15} · 확정까지 {Math.max(0, 15 - state.pity.genesisFailStreak)}회</div>
        <button className="btn sm ghost wide" onClick={() => go('genesis')}>태초 전용 합성으로</button>
      </div>

      {results && (
        <div className="overlay gradient" onClick={() => setResults(null)}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 'clamp(8px,2vh,24px)', width: 'min(1700px, 96dvw)', maxHeight: '94dvh' }} onClick={(e) => e.stopPropagation()}>
            <div style={{ fontFamily: 'var(--serif)', fontSize: 'var(--fs-2xl)', color: 'var(--paper)' }}>
              {results.length}장의 기억이 되돌아왔다
            </div>
            <div className="reveal-row">
              {results.map((r, i) => {
                const ch = CHARACTER_BY_ID[r.charId];
                return (
                  <div
                    key={i}
                    className={`reveal-card grade-${r.grade} ${r.isNew ? 'new' : 'dup'}`}
                    style={{ animationDelay: `${Math.min(i, 9) * 0.07}s`, ['--grade-color' as string]: GRADE_META_BY[r.grade].color }}
                    onClick={() => { setResults(null); go('detail', ch.id); }}
                    data-new={r.isNew ? '1' : '0'}
                  >
                    <div className="card-art" style={{ background: `radial-gradient(120% 80% at 50% 25%, ${ATTRIBUTE_META[ch.attribute]?.color ?? '#f0cf7d'}22, #0a1713 72%)` }}>
                      <CardArt ch={ch} />
                      <span className="attr-emblem" aria-hidden>{ATTRIBUTE_META[ch.attribute]?.glyph ?? '✧'}</span>
                    </div>
                    <div className="card-shade" />
                    <div style={{ position: 'absolute', bottom: 6, left: 8, right: 8 }}>
                      <div style={{ fontFamily: 'var(--serif)', fontSize: 'var(--fs-sm)', color: 'var(--paper)' }}>{ch.name}</div>
                      <div style={{ fontSize: 'var(--fs-xs)', color: GRADE_META_BY[r.grade].color }}>{r.grade} · {ch.attribute}</div>
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="rowflex" style={{ gap: 16 }}>
              <button className="btn primary" onClick={() => setResults(null)} data-testid="close-result">확인</button>
              <button className="btn ghost" onClick={() => { setResults(null); setHistoryOpen(true); }}>기록 보기</button>
            </div>
            <div className="tiny muted">카드를 누르면 상세로 이동합니다 · 새 카드 1장은 자동으로 영구 보호됩니다</div>
          </div>
        </div>
      )}

      {historyOpen && (
        <div className="overlay" onClick={() => setHistoryOpen(false)}>
          <div className="dialog" onClick={(e) => e.stopPropagation()}>
            <h2>소환 기록</h2>
            <div className="tiny muted">최근 300건 · 총 {state.counters.summons}회 소환 · 확률 조작 없음</div>
            <div className="scroll-y" style={{ maxHeight: 620 }}>
              <table className="tbl">
                <thead>
                  <tr><th>시각</th><th>등급</th><th>캐릭터</th><th>구분</th></tr>
                </thead>
                <tbody>
                  {state.logs.summons.slice(0, 80).map((r) => (
                    <tr key={r.id}>
                      <td className="num muted">{new Date(r.at).toLocaleString('ko-KR', { hour12: false })}</td>
                      <td style={{ color: GRADE_META_BY[r.grade].color }}>{r.grade}</td>
                      <td>{CHARACTER_BY_ID[r.charId].name}</td>
                      <td>{r.isNew ? '신규' : '중복'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {state.logs.summons.length === 0 && <div className="small muted">기록이 없습니다.</div>}
            </div>
            <div className="dialog-actions">
              <button className="btn sm" onClick={() => setHistoryOpen(false)}>닫기</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
