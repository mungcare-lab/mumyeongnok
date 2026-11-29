import { useEffect, useMemo, useRef, useState } from 'react';
import { useStore } from '../store';
import {
  autoResolve, battleSummary, canAuto, createBattleFromSave, playerAct, setBattleAuto, stepBattle,
  usableSkills, type BattleState, type Fighter,
} from '../engine/combat';
import { applyHuntResult } from '../engine/field';
import type { RewardBundle } from '../engine/field';
import { createRandom, randomSeed } from '../engine/rng';
import { CHARACTER_BY_ID } from '../data/characters';
import { GRADE_META_BY } from '../data/config';
import { MATERIAL_BY_ID } from '../data/materials';
import { RELIC_BY_ID } from '../data/relics';
import { STATUS_META } from '../engine/status';
import { CardArt } from '../components/CardArt';
import { MonsterArt } from '../components/MonsterArt';
import { MONSTER_BY_ID } from '../data/monsters';
import { errorText } from '../store';

const KIND_LABEL: Record<string, string> = { basic: '기본', active: '액티브', ultimate: '궁극기' };

function StatusDots({ f }: { f: Fighter }) {
  return (
    <div className="status-row">
      {f.statuses.map((s) => (
        <span className="status-dot" key={s.kind} title={`${STATUS_META[s.kind].name} ${s.duration}턴`}>
          {STATUS_META[s.kind].glyph}{s.stacks > 1 ? s.stacks : ''}
        </span>
      ))}
      {f.shield > 0 && <span className="status-dot" style={{ background: 'rgba(127,208,224,.2)', color: '#bfe9f2' }}>⛨{Math.round(f.shield)}</span>}
    </div>
  );
}

function UnitCard({ f, active, target, onClick }: { f: Fighter; active: boolean; target: boolean; onClick?: () => void }) {
  const ch = f.charId ? CHARACTER_BY_ID[f.charId] : null;
  const hpPct = Math.max(0, (f.hp / f.stats.maxHp) * 100);
  return (
    <button
      className={`battle-unit ${active ? 'active' : ''} ${target ? 'target' : ''} ${f.alive ? '' : 'dead'}`}
      onClick={onClick}
      disabled={!f.alive || !onClick}
      data-testid={`unit-${f.uid}`}
    >
      <div className="art">
        {ch ? <CardArt ch={ch} /> : f.monsterId && MONSTER_BY_ID[f.monsterId] ? <MonsterArt mon={MONSTER_BY_ID[f.monsterId]} /> : <div className="monster-glyph" style={{ display: 'grid', placeItems: 'center', height: '100%' }}>◈</div>}
      </div>
      <div className="info">
        <div className="nm">{f.name}</div>
        <div className="hpbar"><i style={{ width: `${hpPct}%` }} className={f.side === 'enemy' ? '' : ''} /></div>
        <div className="gaugebar"><i style={{ width: `${Math.min(100, f.gauge)}%` }} /></div>
        <div className="resolvebar"><i style={{ width: `${Math.min(100, f.resolve)}%` }} /></div>
        <div className="tiny muted" style={{ fontSize: 'clamp(7px,1.05vh,11px)' }}>{Math.round(f.hp)} / {f.stats.maxHp}</div>
        <StatusDots f={f} />
      </div>
    </button>
  );
}

export function BattleScreen() {
  const { state, set, toast, battleSession, endBattle, setAutoHunt, go } = useStore();
  const [speed, setSpeed] = useState<1 | 2>(1);
  const session = battleSession;
  const initialAuto = !!session?.auto && canAuto(state.account.level);
  const battleRef = useRef<BattleState | null>(null);
  if (!battleRef.current && session) {
    battleRef.current = createBattleFromSave(state, session.encounter, { seed: session.seed, auto: initialAuto, size: state.battleSize ?? 3, speed: 1 });
  }
  const [battle, setBattle] = useState<BattleState | null>(battleRef.current);
  const [targetUid, setTargetUid] = useState<string | null>(null);
  const [rewards, setRewards] = useState<RewardBundle | null>(null);
  const [applied, setApplied] = useState(false);
  const appliedRef = useRef(false);
  const rng = useMemo(() => createRandom(randomSeed()), []);

  // 한 행동씩 진행
  useEffect(() => {
    if (!battle || battle.outcome !== 'ongoing' || battle.awaitingInput) return;
    const delay = speed === 1 ? 700 : 340;
    const t = window.setTimeout(() => setBattle((b) => (b ? stepBattle(b) : b)), delay);
    return () => window.clearTimeout(t);
  }, [battle, speed]);

  // 전투 종료 → 필드 보상 반영(1회)
  useEffect(() => {
    if (!battle || !session || battle.outcome === 'ongoing' || appliedRef.current) return;
    appliedRef.current = true;
    const victory = battle.outcome === 'allyWin';
    const r = applyHuntResult(state, {
      groundId: session.encounter.groundId,
      monsters: session.encounter.monsters,
      victory,
      rounds: battle.round,
      boss: session.encounter.boss,
      rng,
      now: Date.now(),
    });
    if (r.ok) {
      set(r.state);
      setRewards(r.data.rewards);
      setApplied(true);
      if (!victory) setAutoHunt(false);
    } else {
      toast(errorText(r.error), true);
      setApplied(true);
    }
  }, [battle, session, state, set, rng, setAutoHunt, toast]);

  if (!session || !battle) {
    return (
      <div className="panel">
        <div className="panel-title">전투</div>
        <div className="small muted">진행 중인 전투가 없습니다.</div>
        <button className="btn primary" onClick={() => go('field')}>필드로</button>
      </div>
    );
  }

  const summary = battleSummary(battle);
  const autoUnlocked = canAuto(state.account.level);
  const active = battle.allies.find((a) => a.uid === battle.activeUid);
  const skills = active ? usableSkills(battle, active.uid) : [];
  const aliveEnemies = battle.enemies.filter((e) => e.alive);
  const selectedTarget = targetUid ?? aliveEnemies[0]?.uid ?? null;

  const useSkill = (skillId: string) => {
    if (!active || !battle.awaitingInput) return;
    const next = playerAct(battle, active.uid, skillId, selectedTarget ?? undefined);
    if (next === battle) {
      toast('아직 사용할 수 없는 스킬입니다.', true);
      return;
    }
    setBattle(next);
    setTargetUid(null);
  };

  const toggleAuto = () => {
    if (!autoUnlocked) { toast(errorText('AUTO_LOCKED'), true); return; }
    const nextAuto = !battle.auto;
    setBattle(setBattleAuto(battle, nextAuto));
  };

  const logTail = battle.log.slice(-14);

  return (
    <div className="battle-screen">
      <div className="battle-top">
        <span className="tag gold">R {battle.round} / {battle.maxRounds}</span>
        <span className="tag">{battle.meta.label}</span>
        <span className="tag">{battle.meta.size}대{battle.meta.size}</span>
        {battle.boss && <span className="tag red">보스 {battle.boss.phase}페이즈 {battle.boss.weakUntilRound >= battle.round ? '· 약점 노출' : ''}</span>}
        <div className="grow" />
        <button className="btn tiny-btn" onClick={() => setSpeed(speed === 1 ? 2 : 1)} data-testid="speed-toggle">{speed}배속</button>
        <button className={`btn tiny-btn ${battle.auto ? 'primary' : ''}`} onClick={toggleAuto} disabled={!autoUnlocked} data-testid="auto-battle" title={autoUnlocked ? '자동전투' : 'Lv.10 해금'}>
          자동 {autoUnlocked ? '' : 'Lv.10'}
        </button>
        <button className="btn tiny-btn ghost" onClick={() => { endBattle(); toast('전투에서 후퇴했습니다.'); }} data-testid="retreat">후퇴</button>
      </div>

      {battle.boss?.telegraph && (
        <div className="tele-banner" data-testid="telegraph">
          ⚠ {battle.enemies.find((e) => e.isBoss)?.name} — 「{battle.boss.telegraph.name}」 예고! 다음 행동에 아군 전체 강타
        </div>
      )}

      <div className="battle-field">
        <div className="battle-row">
          {battle.enemies.map((f) => (
            <UnitCard key={f.uid} f={f} active={false} target={selectedTarget === f.uid} onClick={f.alive ? () => setTargetUid(f.uid) : undefined} />
          ))}
        </div>
        <div className="battle-log" ref={(el) => { if (el) el.scrollTop = el.scrollHeight; }}>
          {logTail.map((e, i) => (
            <div key={i} className={e.type === 'damage' ? 'dmg' : e.type === 'heal' ? 'heal' : e.type === 'phase' ? 'phase' : e.type === 'telegraph' ? 'telegraph' : ''}>
              {e.type === 'action' || e.type === 'ultimate' ? '▸ ' : ''}{e.text}
            </div>
          ))}
        </div>
        <div className="battle-row">
          {battle.allies.map((f) => (
            <UnitCard key={f.uid} f={f} active={battle.activeUid === f.uid} target={false} onClick={undefined} />
          ))}
        </div>
      </div>

      <div className="battle-controls">
        {battle.outcome === 'ongoing' && !battle.awaitingInput && (
          <div className="small muted grow" style={{ display: 'flex', alignItems: 'center' }}>
            {battle.auto ? '자동전투 진행 중…' : '행동 순서를 기다리는 중…'}
          </div>
        )}
        {battle.awaitingInput && active && (
          <>
            <div className="stack" style={{ gap: 2, minWidth: 'clamp(80px,12vw,140px)' }}>
              <div className="tiny gold" style={{ fontFamily: 'var(--serif)' }}>{active.name} 차례</div>
              <div className="tiny muted">대상: {battle.enemies.find((e) => e.uid === selectedTarget)?.name ?? '자동'}</div>
            </div>
            <div className="skill-list">
              {skills.map(({ skill, ready, reason }) => (
                <button
                  key={skill.id}
                  className={`skill-btn ${skill.kind === 'ultimate' ? 'ult' : ''}`}
                  disabled={!ready}
                  onClick={() => useSkill(skill.id)}
                  data-testid={`skill-${skill.kind}`}
                  title={skill.desc}
                >
                  <span className="nm">{skill.name}</span>
                  <span className="meta">
                    {KIND_LABEL[skill.kind]}{skill.powerPct > 0 ? ` · ${skill.powerPct}%` : skill.healPct > 0 ? ` · 회복 ${skill.healPct}%` : ''}{!ready ? ` · ${reason}` : ''}
                  </span>
                </button>
              ))}
            </div>
          </>
        )}
        {battle.outcome !== 'ongoing' && (
          <div className="grow small gold" style={{ display: 'flex', alignItems: 'center' }}>
            전투 종료 — {battle.outcome === 'allyWin' ? '승리' : battle.outcome === 'draw' ? '무승부' : '패배'} · {battle.round}라운드
          </div>
        )}
      </div>

      {battle.outcome !== 'ongoing' && applied && (
        <div className="overlay gradient">
          <div className="dialog" style={{ width: 'min(900px, 94dvw)' }}>
            <h2 data-testid="battle-result">{battle.outcome === 'allyWin' ? '전투 승리' : battle.outcome === 'draw' ? '무승부' : '전투 패배'}</h2>
            <div className="rowflex wrap" style={{ gap: 6 }}>
              <span className="tag gold">{summary.rounds}라운드</span>
              <span className="tag">생존 {summary.survivors} / {battle.allies.length}</span>
              <span className="tag">아군 피해 {summary.damage.ally.toLocaleString()}</span>
              <span className="tag">적 피해 {summary.damage.enemy.toLocaleString()}</span>
              {summary.healing > 0 && <span className="tag">회복 {Math.round(summary.healing).toLocaleString()}</span>}
            </div>
            {rewards ? (
              <div className="stack" style={{ gap: 5 }}>
                <div className="section-label">획득</div>
                <div className="battle-result-rewards">
                  {rewards.gold > 0 && <span className="tag gold">골드 +{rewards.gold.toLocaleString()}</span>}
                  {rewards.xp > 0 && <span className="tag">경험치 +{rewards.xp}</span>}
                  {rewards.levelUps > 0 && <span className="tag green">계정 레벨 +{rewards.levelUps}</span>}
                  {Object.entries(rewards.materials).map(([id, q]) => <span className="tag" key={id}>{MATERIAL_BY_ID[id]?.name ?? id} ×{q}</span>)}
                  {rewards.relics.map((rid, i) => {
                    const r = RELIC_BY_ID[rid];
                    return <span className="tag" key={`${rid}-${i}`} style={{ color: r ? GRADE_META_BY[r.grade].color : undefined, borderColor: r ? `${GRADE_META_BY[r.grade].color}66` : undefined }}>유물 · {r?.name ?? rid} ({r?.grade})</span>;
                  })}
                  {rewards.chest && <span className="tag gold">보물상자({rewards.chest.grade}) 무료 개봉 · 골드 {rewards.chest.gold}</span>}
                  {rewards.codexNew.length > 0 && <span className="tag">도감 신규 {rewards.codexNew.length}종</span>}
                  {rewards.exploration > 0 && <span className="tag">탐험도 +{rewards.exploration}</span>}
                  {rewards.hidden && <span className="tag gold">숨겨진 장소 발견 — 이름 없는 제단</span>}
                  {rewards.bossDefeated && <span className="tag red">필드 보스 처치 — 보스 전용 재료 획득</span>}
                  {rewards.gold === 0 && rewards.relics.length === 0 && Object.keys(rewards.materials).length === 0 && <span className="tag">획득 없음 (패배)</span>}
                </div>
                <div className="tiny muted">재출현 쿨타임이 적용됩니다. 자동사냥은 패배 시 중지됩니다.</div>
              </div>
            ) : <div className="small muted">결과를 정리하는 중…</div>}
            <div className="dialog-actions">
              <button className="btn primary" onClick={endBattle} data-testid="battle-close">필드로</button>
              <button className="btn" onClick={() => { endBattle(); go('party'); }}>군단 편성</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
