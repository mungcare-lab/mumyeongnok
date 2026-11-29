import { useMemo, useRef, useState } from 'react';
import { useStore } from '../store';
import { CHARACTER_BY_ID } from '../data/characters';
import { AWAKEN_STAT_PCT, AWAKEN_STEPS, ESSENCE_AWAKEN_COST, ESSENCE_GRADES, GRADE_META_BY } from '../data/config';
import { createRandom, randomSeed } from '../engine/rng';
import { availableDupes, awaken, awakeStep } from '../engine/game';
import { CardArt } from '../components/CardArt';
import { MagicCircle, ParticleField, StarPips } from '../components/RitualFX';
import { playAwakenResult, vibrate } from '../effects/audio';

export function AwakeningScreen() {
  const { state, detailId, set, toast, go } = useStore();
  const rng = useMemo(() => createRandom(randomSeed()), []);
  const owned = Object.entries(state.cards)
    .map(([id, s]) => ({ ch: CHARACTER_BY_ID[Number(id)], s }))
    .filter((x) => x.ch && x.s.count > 0)
    .sort((a, b) => b.s.stars - a.s.stars || a.ch.id - b.ch.id);
  const [selected, setSelected] = useState<number | null>(detailId ?? owned[0]?.ch.id ?? null);
  const ch = selected ? CHARACTER_BY_ID[selected] : null;
  const stack = selected ? state.cards[String(selected)] : undefined;
  const info = selected ? awakeStep(state, selected) : null;
  const [pulse, setPulse] = useState<'idle' | 'ok' | 'fail'>('idle');
  const [fx, setFx] = useState<{ success: boolean; stars: number; before: number; consumed: number; usedEssence: boolean; name: string; grade: string } | null>(null);
  const timer = useRef<number | null>(null);
  const soundOn = !!state.settings.sound;
  const vibrationOn = state.settings.vibration !== false;
  const fxQuality = state.settings.effects ?? (state.settings.quality === 'low' ? 'low' : 'high');

  const run = () => {
    if (!selected) return;
    const r = awaken(state, selected, rng);
    if (!r.ok) {
      toast(r.error === 'NOT_ENOUGH_DUPES' ? '중복 카드가 부족합니다. (최초 1장은 성장 대상으로만 쓰입니다)' : r.error === 'NOT_ENOUGH_ESSENCE' ? '각성의 정수가 부족합니다.' : '각성할 수 없습니다.', true);
      return;
    }
    set(r.state);
    setPulse(r.data.success ? 'ok' : 'fail');
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setPulse('idle'), 1500);
    setFx({ success: r.data.success, stars: r.data.stars, before: stack?.stars ?? 0, consumed: r.data.consumed, usedEssence: r.data.usedEssence, name: ch?.name ?? '', grade: ch?.grade ?? 'N' });
    playAwakenResult(r.data.success, r.data.stars, soundOn);
    if (r.data.success) vibrate(vibrationOn, 30);
  };

  return (
    <div className="body two">
      <div className="panel scroll">
        <div className="panel-title">각성 <span className="sub">제13장 · 최대 5성</span></div>
        <div className="hint">N~SSR은 같은 캐릭터 중복 카드로, UR·LR은 전용 재화 '각성의 정수'로 각성합니다. 실패해도 재료 1장만 소멸하고 나머지는 남습니다.</div>
        <div className="rule" />
        <table className="tbl">
          <thead><tr><th>단계</th><th>중복</th><th>성공</th></tr></thead>
          <tbody>
            {AWAKEN_STEPS.map((s) => (
              <tr key={s.from}><td>{s.from}성 → {s.to}성</td><td className="num">{s.materials}장</td><td className="num gold">{s.successPct}%</td></tr>
            ))}
          </tbody>
        </table>
        <div className="tiny muted">UR·LR 전용: {ESSENCE_AWAKEN_COST.join(' / ')} 정수 (성공률은 동일 표)</div>
        <div className="rule" />
        <div className="section-label">보유 캐릭터 {owned.length}종</div>
        <div className="scroll-y" style={{ flex: 1 }}>
          {owned.length === 0 && <div className="small muted">보유 카드가 없습니다. 먼저 소환으로 카드를 모아 주세요.</div>}
          {owned.map(({ ch: c, s }) => {
            const dup = availableDupes(state, c.id);
            const ess = ESSENCE_GRADES.includes(c.grade);
            const can = s.stars < 5 && (ess ? state.currencies.essence >= ESSENCE_AWAKEN_COST[Math.min(s.stars, 4)] : dup >= AWAKEN_STEPS[Math.min(s.stars, 4)].materials);
            return (
              <button
                key={c.id}
                className="row"
                style={{ width: '100%', background: selected === c.id ? 'rgba(217,185,106,.1)' : 'transparent', border: 'none', color: 'inherit', textAlign: 'left', cursor: 'pointer', padding: '12px 8px', borderRadius: 10 }}
                onClick={() => setSelected(c.id)}
                data-testid={`awaken-select-${c.id}`}
              >
                <span style={{ color: GRADE_META_BY[c.grade].color, width: 42 }}>{c.grade}</span>
                <span className="grow ellipsis">{c.name}</span>
                <span className="gold" style={{ letterSpacing: -1 }}>{'★'.repeat(s.stars) || '—'}</span>
                <span className={`tiny ${can ? 'gold' : 'muted'}`} style={{ width: 74, textAlign: 'right' }}>
                  {s.stars >= 5 ? '완성' : can ? '가능' : '재료 부족'}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="panel">
        {!ch || !stack || !info ? (
          <div className="small muted">각성할 캐릭터를 선택하세요.</div>
        ) : (
          <>
            <div className="rowflex" style={{ gap: 20 }}>
              <div className="card" style={{ width: 150, flex: '0 0 auto' }}>
                <div className="card-art"><CardArt ch={ch} /></div>
                <div className="card-shade" />
                <div className="card-badge" style={{ color: GRADE_META_BY[ch.grade].color }}>{ch.grade}</div>
              </div>
              <div className="stack" style={{ gap: 8 }}>
                <div className="rowflex" style={{ gap: 12 }}>
                  <span style={{ fontFamily: 'var(--serif)', fontSize: 40, color: 'var(--paper)' }}>{ch.name}</span>
                  <span className="tag">{ch.type}</span>
                  {info.useEssence && <span className="tag red">전용 재화 각성</span>}
                </div>
                <div className="rowflex" style={{ gap: 8 }}>
                  {[1, 2, 3, 4, 5].map((n) => <span key={n} className={`pip ${stack.stars >= n ? 'on' : ''}`} />)}
                  <span className="small gold">{stack.stars}성 · 능력치 +{AWAKEN_STAT_PCT[stack.stars]}%</span>
                </div>
                <div className="tiny muted">보유 {stack.count}장 · 중복 가능 {availableDupes(state, ch.id)}장 · 🔒 최초 1장 보호</div>
              </div>
              <div className="grow" />
              <div className="right">
                <div className="tiny muted">각성의 정수</div>
                <div style={{ fontFamily: 'var(--serif)', fontSize: 32 }} className="gold">{state.currencies.essence}</div>
              </div>
            </div>

            <div className="rule" />
            {info.maxed ? (
              <div className="stack">
                <div className="section-label">5성 완성</div>
                <div className="small">최대 각성입니다. 능력치 +{AWAKEN_STAT_PCT[5]}%.</div>
                <div className="row" style={{ fontSize: 15 }}>5성: {ch.awakening[4]}</div>
              </div>
            ) : (
              <>
                <div className="rowflex" style={{ justifyContent: 'space-between' }}>
                  <div className="section-label">다음 단계 · {info.stars}성 → {info.stars + 1}성</div>
                  <span className="tag gold">성공 {info.successPct}%</span>
                </div>
                <div className="protect-grid" style={{ gridTemplateColumns: 'repeat(3,1fr)' }}>
                  <div className="protect-cell"><div className="k">{info.useEssence ? '필요 정수' : '필요 중복'}</div><div className="v">{info.useEssence ? info.needEssence : info.needDupe}{info.useEssence ? '' : '장'}</div></div>
                  <div className="protect-cell"><div className="k">현재 보유</div><div className="v">{info.useEssence ? state.currencies.essence : availableDupes(state, ch.id)}</div></div>
                  <div className="protect-cell"><div className="k">실패 시 소멸</div><div className="v">1</div></div>
                </div>
                <div className="small" style={{ lineHeight: 1.7 }}>
                  <span className="gold">{info.stars + 1}성 효과</span> · {ch.awakening[Math.min(info.stars, 4)]}
                </div>
                <div className="rowflex" style={{ gap: 14 }}>
                  <button className="btn primary" onClick={run} data-testid="awaken-run">각성하기</button>
                  <button className="btn ghost" onClick={() => go('codex')}>다른 카드 보기</button>
                  <div className="grow" />
                  <span className={`small ${pulse === 'ok' ? 'gold' : pulse === 'fail' ? 'danger' : 'muted'}`}>
                    {pulse === 'ok' ? '각성 성공' : pulse === 'fail' ? '각성 실패' : '최초 1장은 성장 대상으로 유지됩니다'}
                  </span>
                </div>
              </>
            )}

            <div className="rule" />
            <div className="section-label">각성 단계별 변화</div>
            <div className="scroll-y" style={{ maxHeight: 300 }}>
              {ch.awakening.map((a, i) => (
                <div className="row" key={i} style={{ fontSize: 15, opacity: stack.stars > i ? 1 : 0.7 }}>
                  <span className="gold" style={{ width: 22 }}>{stack.stars > i ? '✓' : `${i + 1}`}</span>
                  <span className="grow">{a}</span>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {fx && (
        <div className="overlay gradient" onClick={() => setFx(null)}>
          <div className="dialog" style={{ width: 'min(720px, 94dvw)', alignItems: 'center', textAlign: 'center' }} onClick={(e) => e.stopPropagation()}>
            <h2>{fx.success ? '각성 성공' : '각성 실패'}</h2>
            <div className="ritual-stage" style={{ width: '100%', minHeight: 'clamp(110px,26vh,240px)' }} data-testid="awaken-fx">
              <ParticleField color={fx.success ? '#f0cf7d' : '#8a8f8b'} quality={fxQuality} active={fx.success} seed={fx.stars + 11} />
              <MagicCircle grade={fx.success ? 'SSR' : 'N'} state={fx.success ? 'burst' : 'cracked'} size={170} />
              <div style={{ position: 'absolute', bottom: 8, left: 8, right: 8 }}>
                <StarPips stars={fx.stars} />
                <div className="ritual-title" style={{ fontSize: 'var(--fs-lg)' }}>
                  {fx.success ? `${fx.name} ${fx.before}성 → ${fx.stars}성` : `${fx.name} — 재료 ${fx.usedEssence ? '정수 1' : '1장'}만 소멸`}
                </div>
              </div>
            </div>
            <div className="rowflex wrap" style={{ gap: 6, justifyContent: 'center' }}>
              {fx.success && <span className="tag gold">능력치 +{AWAKEN_STAT_PCT[fx.stars]}%</span>}
              {fx.success && <span className="tag">스킬 강화 · {fx.stars}성 효과 적용</span>}
              {!fx.success && <span className="tag">최초 1장 유지 · 나머지 반환</span>}
              {fx.usedEssence && <span className="tag red">각성의 정수 사용</span>}
            </div>
            <div className="dialog-actions" style={{ justifyContent: 'center' }}>
              <button className="btn primary" onClick={() => setFx(null)} data-testid="awaken-close">확인</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
