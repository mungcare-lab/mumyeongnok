import { useMemo, useRef, useState } from 'react';
import { useStore } from '../store';
import { CHARACTER_BY_ID, CHARACTERS } from '../data/characters';
import type { Grade } from '../data/characters';
import { FUSION_RULES, FUSION_RULE_BY, GENESIS, GRADE_META_BY } from '../data/config';
import { createRandom, randomSeed } from '../engine/rng';
import {
  autoPick,
  availableDupes,
  fuse,
  genesis,
  genesisGuaranteed,
  genesisRemaining,
  gradeDupes,
  ownedCount,
  totalGradeDupes,
  validatePicks,
  type Pick,
} from '../engine/game';
import { CardArt } from '../components/CardArt';
import { MagicCircle, ParticleField, RiftFX, type FXQuality } from '../components/RitualFX';
import { playFusionCharge, playFusionResult, playGenesisSequence, vibrate } from '../effects/audio';

interface Outcome {
  kind: 'promotion' | 'genesis';
  success: boolean;
  guaranteed: boolean;
  resultCharId: number | null;
  returned: number[];
  destroyed: number[];
  materials: number[];
  grade: Grade;
}

export function FusionScreen({ genesis: isGenesis = false }: { genesis?: boolean }) {
  const { state, set, go, toast } = useStore();
  const rng = useMemo(() => createRandom(randomSeed()), []);
  const [fromGrade, setFromGrade] = useState<Grade>('N');
  const rule = FUSION_RULE_BY[fromGrade];
  const need = isGenesis ? GENESIS.materials : rule.materials;
  const grade: Grade = isGenesis ? 'UR' : fromGrade;

  const [picks, setPicks] = useState<Pick[]>(() => autoPick(state, grade, need));
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [checked, setChecked] = useState(false);
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [stage, setStage] = useState(0);
  const [fxStage, setFxStage] = useState(0);
  const timers = useRef<number[]>([]);
  const fxQuality: FXQuality = state.settings.effects ?? (state.settings.quality === 'low' ? 'low' : 'high');
  const soundOn = !!state.settings.sound;
  const vibrationOn = state.settings.vibration !== false;

  const pool = gradeDupes(state, grade);
  const pickedTotal = picks.reduce((a, b) => a + b.count, 0);
  const remainingAvailable = Math.max(0, totalGradeDupes(state, grade) - pickedTotal);
  const guaranteed = isGenesis && genesisGuaranteed(state);
  const owned = isGenesis ? CHARACTERS.filter((c) => c.grade === 'UR').reduce((a, c) => a + ownedCount(state, c.id), 0) : 0;

  const resetPicks = (g: Grade, n: number) => setPicks(autoPick(state, g, n));

  const changeGrade = (g: Grade) => {
    setFromGrade(g);
    setPicks(autoPick(state, g, FUSION_RULE_BY[g].materials));
  };

  const addPick = (charId: number) => {
    if (pickedTotal >= need) {
      toast('재료 슬롯이 가득 찼습니다. 슬롯을 눌러 빼세요.', true);
      return;
    }
    const have = availableDupes(state, charId);
    const used = picks.filter((p) => p.charId === charId).reduce((a, b) => a + b.count, 0);
    if (used >= have) {
      toast('최초 1장은 보호됩니다. 중복 카드가 부족합니다.', true);
      return;
    }
    setPicks((prev) => {
      const found = prev.find((p) => p.charId === charId);
      if (found) return prev.map((p) => (p.charId === charId ? { ...p, count: p.count + 1 } : p));
      return [...prev, { charId, count: 1 }];
    });
  };

  const removePick = (charId: number) => {
    setPicks((prev) =>
      prev
        .map((p) => (p.charId === charId ? { ...p, count: p.count - 1 } : p))
        .filter((p) => p.count > 0),
    );
  };

  const canRun = pickedTotal === need && validatePicks(state, picks, grade, need);

  const run = () => {
    if (isGenesis) {
      if (!checked) {
        toast('최종 확인에 체크해야 합니다.', true);
        return;
      }
      const r = genesis(state, picks, rng, true);
      if (!r.ok) {
        toast(r.error === 'BAD_PICKS' ? '신격 중복 4장을 채워야 합니다.' : '진행할 수 없습니다.', true);
        return;
      }
      set(r.state);
      setOutcome({ kind: 'genesis', success: r.data.success, guaranteed: r.data.guaranteed, resultCharId: r.data.success ? GENESIS.targetId : null, returned: r.data.returned, destroyed: r.data.destroyed, materials: picks.flatMap((p) => Array(p.count).fill(p.charId)), grade: 'LR' });
      setConfirmOpen(false);
      setChecked(false);
      setPicks(autoPick(r.state, 'UR', GENESIS.materials));
      setStage(0);
      timers.current.forEach((t) => window.clearTimeout(t));
      timers.current = [];
      playGenesisSequence(r.data.success, r.data.guaranteed, soundOn);
      if (r.data.success && r.data.guaranteed) vibrate(vibrationOn, [40, 60, 40, 60, 120]);
      // 결과는 이미 저장됨 — 연출은 확정된 결과를 재생만 한다.
      const seq = r.data.success ? [900, 1900, 3400, 4800, 6400, 7800] : [900, 1900, 3200, 4400];
      seq.forEach((ms, i) => {
        const t = window.setTimeout(() => setStage(i + 1), ms);
        timers.current.push(t);
      });
    } else {
      const r = fuse(state, fromGrade, picks, rng);
      if (!r.ok) {
        toast('재료 선택을 확인하세요.', true);
        return;
      }
      set(r.state);
      setOutcome({ kind: 'promotion', success: r.data.success, guaranteed: false, resultCharId: r.data.resultCharId, returned: r.data.returned, destroyed: r.data.destroyed, materials: picks.flatMap((p) => Array(p.count).fill(p.charId)), grade: fromGrade });
      setConfirmOpen(false);
      setPicks(autoPick(r.state, fromGrade, need));
      setFxStage(0);
      timers.current.forEach((t) => window.clearTimeout(t));
      timers.current = [];
      playFusionCharge(fromGrade, soundOn);
      const total = r.data.success ? (fromGrade === 'UR' ? 6200 : fromGrade === 'SSR' ? 4200 : 2700) : 1600;
      const marks = r.data.success ? [0.34, 0.64, 0.86] : [0.35, 0.72];
      marks.forEach((m, i) => {
        const t = window.setTimeout(() => setFxStage(i + 1), Math.round(total * m));
        timers.current.push(t);
      });
      const soundTimer = window.setTimeout(() => {
        playFusionResult(fromGrade, r.data.success, soundOn);
        if (r.data.success && fromGrade === 'UR') vibrate(vibrationOn, [30, 40, 60]);
      }, Math.round(total * (r.data.success ? 0.82 : 0.6)));
      timers.current.push(soundTimer);
    }
  };

  const closeOutcome = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
    setStage(0);
    setOutcome(null);
  };

  /* ── 태초 전용 합성 ── */
  if (isGenesis) {
    return (
      <div className="body two">
        <div className="panel scroll">
          <div className="panel-title">태초 전용 합성 <span className="sub">제12장</span></div>
          <div className="hint">
            태초 아르케온은 소환·확정 소환·직접 판매·선택권·이벤트 지급으로 획득할 수 없습니다. 신격(UR) 중복 카드 4장의 봉합 의식으로만 탄생합니다.
          </div>
          <table className="tbl compact">
            <tbody>
              <tr><td>필요 재료</td><td className="gold">UR 중복 4장 (동일 캐릭터 중복 허용)</td></tr>
              <tr><td>성공률</td><td className="gold">10%</td></tr>
              <tr><td>실패 시</td><td>투입 4장 중 무작위 2장 반환 · 2장 소멸</td></tr>
              <tr><td>천장</td><td className="gold">15회 연속 실패 후 16번째 확정 (확정에도 4장 필요)</td></tr>
              <tr><td>천장 초기화</td><td>성공 시 초기화 · 재접속/업데이트 후에도 기록 유지</td></tr>
            </tbody>
          </table>
          <div className="rule" />
          <div className="section-label">천장 진행</div>
          <div className="rowflex" style={{ gap: 14 }}>
            <div className="progress grow"><i style={{ width: `${(state.pity.genesisFailStreak / GENESIS.pityThreshold) * 100}%` }} /></div>
            <span className="num gold" data-testid="pity">{state.pity.genesisFailStreak} / {GENESIS.pityThreshold}</span>
          </div>
          <div className="tiny muted">확정까지 {genesisRemaining(state)}회 · {guaranteed ? '다음 봉합은 확정 성공입니다.' : '연속 실패 시 확정됩니다.'}</div>
          <div className="rule" />
          <div className="protect-grid" style={{ gridTemplateColumns: 'repeat(2,1fr)' }}>
            <div className="protect-cell"><div className="k">보유 신격</div><div className="v">{owned}장</div></div>
            <div className="protect-cell"><div className="k">합성 가능(중복)</div><div className="v">{totalGradeDupes(state, 'UR')}장</div></div>
            <div className="protect-cell"><div className="k">🔒 영구 보유</div><div className="v">{CHARACTERS.filter((c) => c.grade === 'UR' && ownedCount(state, c.id) > 0).length}종</div></div>
            <div className="protect-cell"><div className="k">합성 후 예상 잔여</div><div className="v">{Math.max(0, totalGradeDupes(state, 'UR') - need)}장</div></div>
          </div>
          <div className="tiny muted">최초 획득 신격 4종은 모두 영구 보호되어 재료가 될 수 없습니다. 태초에는 '중복 신격'만 쓰입니다.</div>
          <div className="rule" />
          <div className="tiny muted">누적 봉합 시도 {state.pity.genesisTotal}회 · 총 합성 {state.counters.fusions}회</div>
        </div>

        <div className="panel">
          <div className="rowflex" style={{ justifyContent: 'space-between' }}>
            <div className="panel-title">봉합 의식 <span className="sub">재료 {pickedTotal} / {need}</span></div>
            <div className="rowflex" style={{ gap: 10 }}>
              <button className="btn tiny-btn" onClick={() => setPicks(autoPick(state, 'UR', need))}>자동 선택</button>
              <button className="btn tiny-btn ghost" onClick={() => setPicks([])}>비우기</button>
            </div>
          </div>
          <div className="rowflex" style={{ gap: 16, justifyContent: 'center', padding: '6px 0 2px' }}>
            {Array.from({ length: need }).map((_, i) => {
              const flat: number[] = [];
              picks.forEach((p) => { for (let k = 0; k < p.count; k++) flat.push(p.charId); });
              const id = flat[i];
              const ch = id ? CHARACTER_BY_ID[id] : null;
              return (
                <button
                  key={i}
                  className={`card ${ch ? '' : 'locked'}`}
                  style={{ width: 168, background: 'rgba(8,20,17,.7)', borderStyle: ch ? 'solid' : 'dashed' }}
                  onClick={() => ch && removePick(ch.id)}
                  data-testid={`slot-${i}`}
                >
                  {ch ? (
                    <>
                      <div className="card-art"><CardArt ch={ch} /></div>
                      <div className="card-shade" />
                      <div className="card-info"><div className="card-name" style={{ fontSize: 18 }}>{ch.name}</div></div>
                    </>
                  ) : (
                    <div className="card-lock" style={{ fontSize: 20 }}>＋</div>
                  )}
                </button>
              );
            })}
          </div>
          <div className="tiny muted" style={{ textAlign: 'center' }}>
            슬롯을 누르면 재료를 뺍니다 · 중복 카드만 선택 가능 · 🔒 최초 1장은 선택 불가
          </div>
          <div className="ritual">
            <div className="ritual-step"><div className="n">STAGE 01</div><div className="t">제단 점화</div><div className="d">신격의 중복 기억이 제단에 오른다</div></div>
            <div className="ritual-step"><div className="n">STAGE 02</div><div className="t">기억 봉합</div><div className="d">성공 10% · 실패 시 2장 반환</div></div>
            <div className="ritual-step"><div className="n">STAGE 03</div><div className="t">초월</div><div className="d">공허가 형체를 얻는다 · 천장 초기화</div></div>
          </div>
          <div className="rule" />
          <div className="section-label">중복 신격 재료</div>
          <div className="scroll-y" style={{ maxHeight: 300 }}>
            <div className="card-grid" style={{ gridTemplateColumns: 'repeat(auto-fill,minmax(120px,1fr))', gap: 12 }}>
              {CHARACTERS.filter((c) => c.grade === 'UR').map((c) => {
                const dup = availableDupes(state, c.id);
                const usedHere = picks.filter((p) => p.charId === c.id).reduce((a, b) => a + b.count, 0);
                return (
                  <button key={c.id} className="card" style={{ opacity: dup > 0 ? 1 : 0.45 }} onClick={() => addPick(c.id)} data-testid={`pick-${c.id}`}>
                    <div className="card-art"><CardArt ch={c} /></div>
                    <div className="card-shade" />
                    <div className="card-count">중복 {dup - usedHere}</div>
                    <div className="card-info"><div className="card-name" style={{ fontSize: 16 }}>{c.name}</div></div>
                  </button>
                );
              })}
            </div>
          </div>
          <div className="grow" />
          <label className={`checkbox ${checked ? 'on' : ''}`}>
            <input type="checkbox" checked={checked} onChange={(e) => setChecked(e.target.checked)} data-testid="genesis-confirm" />
            <span>재료 4장이 소멸·반환될 수 있음을 확인했습니다. (최종 확인)</span>
          </label>
          <div className="rowflex" style={{ gap: 14 }}>
            <button className="btn primary grow" disabled={!canRun || !checked} onClick={() => setConfirmOpen(true)} data-testid="genesis-run">
              봉합 의식 시작 · 성공 {guaranteed ? '100%(천장)' : '10%'}
            </button>
            <button className="btn ghost" onClick={() => go('fusion')}>승급 합성</button>
          </div>
        </div>

        {confirmOpen && (
          <div className="overlay" onClick={() => setConfirmOpen(false)}>
            <div className="dialog" style={{ width: 900 }} onClick={(e) => e.stopPropagation()}>
              <h2>마지막 확인</h2>
              <div className="small">
                신격 중복 {need}장을 투입합니다. 실패하면 2장이 반환되고 2장이 소멸합니다.
                <br />
                현재 천장 {state.pity.genesisFailStreak}/{GENESIS.pityThreshold} · {guaranteed ? '이번 시도는 확정 성공입니다.' : '실패 시 천장이 1 증가합니다.'}
              </div>
              <div className="dialog-actions">
                <button className="btn ghost" onClick={() => setConfirmOpen(false)}>취소</button>
                <button className="btn primary" onClick={run} data-testid="genesis-confirm-run">봉합한다</button>
              </div>
            </div>
          </div>
        )}

        {outcome && (() => {
          const finalStage = outcome.success ? 6 : 4;
          const got = CHARACTER_BY_ID[GENESIS.targetId];
          const matChars = outcome.materials.slice(0, 4).map((id) => CHARACTER_BY_ID[id]).filter(Boolean);
          const skip = () => {
            timers.current.forEach((t) => window.clearTimeout(t));
            timers.current = [];
            setStage(finalStage);
            playGenesisSequence(outcome.success, outcome.guaranteed, soundOn);
          };
          return (
            <div className="overlay gradient">
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 'clamp(6px,1.4vh,18px)', width: 'min(1500px, 94dvw)' }}>
                <div
                  className={`ritual-stage ${outcome.success && stage >= 5 ? 'shake' : ''} ${outcome.success ? 'flash' : ''} ${stage < 1 ? 'dark' : ''}`}
                  style={{ width: '100%', minHeight: 'clamp(130px,40vh,380px)', border: '1px solid rgba(217,185,106,.25)' }}
                  data-testid="genesis-fx"
                >
                  <ParticleField color={outcome.guaranteed ? '#f0cf7d' : '#d8cfe6'} quality={fxQuality} active={stage >= 2 && stage < 6} seed={outcome.resultCharId ?? 50} />
                  {stage >= 1 && stage < 2 && (
                    <div className="lift-cards">
                      {matChars.map((c, i) => (
                        <div className="lift-card" key={i}>
                          <CardArt ch={c} />
                          <div className="card-shade" />
                        </div>
                      ))}
                    </div>
                  )}
                  {stage >= 2 && stage < 4 && <MagicCircle grade="LR" state={stage >= 3 ? 'burst' : 'charging'} guaranteed={outcome.guaranteed} size={230} />}
                  {stage >= 4 && <RiftFX color={outcome.success ? '#d8cfe6' : '#8a7f9a'} open={outcome.success} />}
                  {stage >= 4 && !outcome.success && <MagicCircle grade="LR" state="cracked" size={210} />}
                  {stage >= 4 && outcome.success && (
                    <div className="card result-card" style={{ width: 'clamp(110px,26vh,260px)', borderColor: '#d8cfe6aa', filter: stage < 6 ? 'brightness(0) saturate(0)' : 'none', transition: 'filter .9s ease' }}>
                      <div className="card-art"><CardArt ch={got} /></div>
                      <div className="card-shade" />
                      <div className="card-badge" style={{ color: '#b9b3c9' }}>LR · 태초</div>
                      <div className="card-info"><div className="card-name">{got.name}</div><div className="card-meta">공허 · 존재 이전의 빈자리</div></div>
                    </div>
                  )}
                  {outcome.guaranteed && <span className="tag gold" style={{ position: 'absolute', top: 6, left: 6 }}>천장 확정</span>}
                  <div className="ritual-title" style={{ position: 'absolute', bottom: 6, left: 8, right: 8 }}>
                    {!outcome.success
                      ? (stage < 4 ? '봉합이 흔들린다…' : '기억이 흩어졌다')
                      : stage < 1 ? '암전 — 신격의 기억을 제단에 올린다'
                        : stage < 2 ? '신격 4장이 떠오른다'
                          : stage < 3 ? '고대 봉합 마법진 전개'
                            : stage < 4 ? '에너지가 하나로 결합한다'
                              : stage < 6 ? '차원의 균열이 열린다'
                                : '태초 · 아르케온이 기록되었다'}
                  </div>
                  {stage < finalStage && <button className="btn tiny-btn ghost fx-skip" onClick={skip} data-testid="genesis-skip">건너뛰기</button>}
                </div>
                {stage >= finalStage && (
                  <>
                    {!outcome.success && (
                      <div className="small muted" style={{ textAlign: 'center' }}>
                        투입 4장 중 2장 반환 · 2장 소멸 · 천장 {state.pity.genesisFailStreak}/{GENESIS.pityThreshold} · 확정까지 {genesisRemaining(state)}회
                      </div>
                    )}
                    {outcome.success && <div className="small gold">{outcome.guaranteed ? '천장 확정 성공' : '10% 확률 성공'} · 천장이 초기화되었습니다 · 도감 등록 완료</div>}
                    <div className="rowflex" style={{ gap: 6, flexWrap: 'wrap', justifyContent: 'center' }}>
                      {outcome.success && <span className="tag gold">아르케온 ×1 획득</span>}
                      {outcome.returned.map((id, i) => <span className="tag" key={i}>반환 · {CHARACTER_BY_ID[id].name}</span>)}
                      {outcome.destroyed.length > 0 && <span className="tag red">소멸 {outcome.destroyed.length}장</span>}
                    </div>
                    <div className="rowflex" style={{ gap: 8 }}>
                      <button className="btn primary" onClick={closeOutcome} data-testid="genesis-close">확인</button>
                      {outcome.success && <button className="btn ghost" onClick={() => { closeOutcome(); go('detail', GENESIS.targetId); }}>아르케온 상세</button>}
                    </div>
                  </>
                )}
              </div>
            </div>
          );
        })()}
      </div>
    );
  }

  /* ── 승급 합성 ── */
  return (
    <div className="body two">
      <div className="panel scroll">
        <div className="panel-title">승급 합성 <span className="sub">제11장</span></div>
        <div className="section-label">합성 구간</div>
        <div className="chips">
          {FUSION_RULES.map((r) => (
            <button key={r.from} className={`chip ${fromGrade === r.from ? 'on' : ''}`} onClick={() => changeGrade(r.from)} data-testid={`grade-${r.from}`}>
              {r.from} → {r.to}
            </button>
          ))}
        </div>
        <div className="rule" />
        <table className="tbl">
          <tbody>
            <tr><td>필요 재료</td><td className="gold">{rule.materials}장 · 동일 등급 중복</td></tr>
            <tr><td>성공률</td><td className="gold">{rule.successPct}%</td></tr>
            <tr><td>실패 시</td><td>투입 {rule.materials}장 중 무작위 {rule.returned}장 반환 · {rule.destroyed}장 소멸</td></tr>
            <tr><td>동일 캐릭터</td><td>여러 장 사용 가능 (다른 캐릭터 강제 없음)</td></tr>
            <tr><td>최초 카드</td><td>🔒 재료 사용 불가 · 항상 보존</td></tr>
          </tbody>
        </table>
        <div className="rule" />
        <div className="protect-grid" style={{ gridTemplateColumns: 'repeat(2,1fr)' }}>
          <div className="protect-cell"><div className="k">전체 보유({fromGrade})</div><div className="v">{CHARACTERS.filter((c) => c.grade === fromGrade).reduce((a, c) => a + ownedCount(state, c.id), 0)}장</div></div>
          <div className="protect-cell"><div className="k">합성 가능(중복)</div><div className="v">{totalGradeDupes(state, fromGrade)}장</div></div>
          <div className="protect-cell"><div className="k">각성 재료 가능</div><div className="v">{totalGradeDupes(state, fromGrade)}장</div></div>
          <div className="protect-cell"><div className="k">합성 후 예상 잔여</div><div className="v">{remainingAvailable}장</div></div>
        </div>
        <div className="hint">보유 수량에서 최초 보호 1장을 뺀 수가 합성·각성에 쓸 수 있는 중복 수량입니다.</div>
        <div className="rule" />
        <button className="btn ghost wide" onClick={() => go('genesis')}>태초(LR) 전용 합성 →</button>
        <div className="tiny muted">SSR→UR 성공률 5%는 UR 1장당 SSR 약 43장이 필요해 장기 목표로 설계된 구간입니다.</div>
      </div>

      <div className="panel">
        <div className="rowflex" style={{ justifyContent: 'space-between' }}>
          <div className="panel-title">재료 슬롯 <span className="sub">{pickedTotal} / {need}</span></div>
          <div className="rowflex" style={{ gap: 10 }}>
            <button className="btn tiny-btn" onClick={() => setPicks(autoPick(state, fromGrade, need))}>자동 선택</button>
            <button className="btn tiny-btn ghost" onClick={() => setPicks([])}>비우기</button>
          </div>
        </div>
        <div className="rowflex" style={{ gap: 14, justifyContent: 'center', padding: '4px 0' }}>
          {Array.from({ length: need }).map((_, i) => {
            const flat: number[] = [];
            picks.forEach((p) => { for (let k = 0; k < p.count; k++) flat.push(p.charId); });
            const id = flat[i];
            const ch = id ? CHARACTER_BY_ID[id] : null;
            return (
              <button key={i} className={`card ${ch ? '' : 'locked'}`} style={{ width: 148, background: 'rgba(8,20,17,.7)', borderStyle: ch ? 'solid' : 'dashed' }} onClick={() => ch && removePick(ch.id)} data-testid={`slot-${i}`}>
                {ch ? (
                  <>
                    <div className="card-art"><CardArt ch={ch} /></div>
                    <div className="card-shade" />
                    <div className="card-info"><div className="card-name" style={{ fontSize: 17 }}>{ch.name}</div></div>
                  </>
                ) : <div className="card-lock" style={{ fontSize: 18 }}>＋</div>}
              </button>
            );
          })}
        </div>
        <div className="tiny muted" style={{ textAlign: 'center' }}>슬롯을 누르면 재료를 뺍니다 · 🔒 최초 1장은 자동·수동·일괄 합성에서 선택 불가</div>
        <div className="rule" />
        <div className="rowflex" style={{ justifyContent: 'space-between' }}>
          <span className="section-label">중복 {fromGrade} 카드</span>
          <span className="tiny muted">{pool.length}종 · {totalGradeDupes(state, fromGrade)}장</span>
        </div>
        <div className="scroll-y" style={{ maxHeight: 430 }}>
          {pool.length === 0 && <div className="small muted">이 등급의 중복 카드가 없습니다. 소환으로 중복을 모아 보세요.</div>}
          <div className="card-grid" style={{ gridTemplateColumns: 'repeat(auto-fill,minmax(122px,1fr))', gap: 12 }}>
            {pool.map(({ charId, dupes }) => {
              const c = CHARACTER_BY_ID[charId];
              const usedHere = picks.filter((p) => p.charId === charId).reduce((a, b) => a + b.count, 0);
              return (
                <button key={charId} className="card" onClick={() => addPick(charId)} data-testid={`pick-${charId}`}>
                  <div className="card-art"><CardArt ch={c} /></div>
                  <div className="card-shade" />
                  <div className="card-count">중복 {dupes - usedHere}</div>
                  <div className="card-info"><div className="card-name" style={{ fontSize: 16 }}>{c.name}</div></div>
                </button>
              );
            })}
          </div>
        </div>
        <div className="grow" />
        <div className="rowflex" style={{ gap: 14 }}>
          <div className="tiny muted grow">동일 캐릭터 중복 허용 · 실패 시 {rule.returned}장 반환 / {rule.destroyed}장 소멸</div>
          <button className="btn primary" disabled={!canRun} onClick={() => setConfirmOpen(true)} data-testid="fusion-run">
            합성 · 성공 {rule.successPct}%
          </button>
        </div>
      </div>

      {confirmOpen && (
        <div className="overlay" onClick={() => setConfirmOpen(false)}>
          <div className="dialog" style={{ width: 860 }} onClick={(e) => e.stopPropagation()}>
            <h2>{fromGrade} → {rule.to} 합성</h2>
            <div className="small">
              재료 {need}장을 투입합니다. 성공하면 {rule.to} 1장을 얻고, 실패하면 {rule.returned}장이 반환되고 {rule.destroyed}장이 소멸합니다.
              최초 보호 카드는 투입되지 않습니다.
            </div>
            <div className="rowflex" style={{ gap: 12 }}>
              {picks.map((p) => (
                <span className="tag gold" key={p.charId}>{CHARACTER_BY_ID[p.charId].name} ×{p.count}</span>
              ))}
            </div>
            <div className="dialog-actions">
              <button className="btn ghost" onClick={() => setConfirmOpen(false)}>취소</button>
              <button className="btn primary" onClick={run} data-testid="fusion-confirm">합성한다</button>
            </div>
          </div>
        </div>
      )}

      {outcome && (() => {
        const finalStage = outcome.success ? 3 : 2;
        const got = outcome.resultCharId ? CHARACTER_BY_ID[outcome.resultCharId] : null;
        const color = GRADE_META_BY[got?.grade ?? outcome.grade].color;
        const skip = () => {
          timers.current.forEach((t) => window.clearTimeout(t));
          timers.current = [];
          setFxStage(finalStage);
          playFusionResult(outcome.grade, outcome.success, soundOn);
        };
        return (
          <div className="overlay gradient">
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 'clamp(6px,1.4vh,18px)', width: 'min(1100px, 94dvw)' }}>
              <div className={`ritual-stage ${outcome.success && outcome.grade === 'UR' ? 'shake' : ''} ${fxStage >= 2 ? 'flash' : ''}`} style={{ width: '100%', border: '1px solid rgba(217,185,106,.25)' }} data-testid="fusion-fx">
                <ParticleField color={color} quality={fxQuality} active={fxStage >= 1} seed={outcome.resultCharId ?? 7} />
                {fxStage < finalStage ? (
                  <MagicCircle grade={outcome.grade} state={fxStage >= 1 ? 'burst' : 'charging'} size={220} />
                ) : outcome.success && got ? (
                  <div className="card result-card" style={{ width: 'clamp(100px,24vh,240px)', borderColor: `${color}aa` }}>
                    <div className="card-art" style={{ background: `radial-gradient(120% 80% at 50% 25%, ${color}22, #0a1713 72%)` }}><CardArt ch={got} /></div>
                    <div className="card-shade" />
                    <div className="card-badge" style={{ color }}>{got.grade}</div>
                    <div className="card-info"><div className="card-name">{got.name}</div><div className="card-meta">{got.attribute} · {got.role}</div></div>
                  </div>
                ) : (
                  <MagicCircle grade={outcome.grade} state="cracked" size={200} />
                )}
                <div className="ritual-title" style={{ position: 'absolute', bottom: 6, left: 8, right: 8 }}>
                  {fxStage < finalStage
                    ? (outcome.success ? '기억을 봉합하는 중…' : '기억이 흩어지는 중…')
                    : outcome.success ? `${outcome.grade} → ${got?.grade ?? rule.to} 합성 성공` : '합성 실패'}
                </div>
                {fxStage < finalStage && <button className="btn tiny-btn ghost fx-skip" onClick={skip} data-testid="fusion-skip">건너뛰기</button>}
              </div>
              {fxStage >= finalStage && (
                <>
                  <div className="rowflex" style={{ gap: 6, flexWrap: 'wrap', justifyContent: 'center' }}>
                    {outcome.success && <span className="tag gold">새 카드 1장 · 도감 등록</span>}
                    {!outcome.success && outcome.returned.map((id, i) => <span className="tag" key={i}>반환 · {CHARACTER_BY_ID[id].name}</span>)}
                    {!outcome.success && <span className="tag red">소멸 {outcome.destroyed.length}장</span>}
                  </div>
                  <button className="btn primary" onClick={closeOutcome} data-testid="fusion-close">확인</button>
                </>
              )}
            </div>
          </div>
        );
      })()}
    </div>
  );
}
