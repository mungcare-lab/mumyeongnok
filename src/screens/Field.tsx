import { useEffect, useMemo, useRef, useState } from 'react';
import { useStore } from '../store';
import { canAuto } from '../engine/combat';
import { createRandom, randomSeed } from '../engine/rng';
import {
  autoParty, bossEncounter, bossInfo, claimExploration, enterBoss, enterHunt,
  explorationOf, explorationRewards, gather, gatherRemaining, rollEncounter, spawnRemaining,
} from '../engine/field';
import { BOSS_ZONE, CHESTS, EXPLORATION_REWARDS, GATHER_BY_ID, HIDDEN_SPOT, HUNTS, REGION } from '../data/field';
import { MONSTERS, BOSS, type MonsterDef } from '../data/monsters';
import { MATERIAL_BY_ID } from '../data/materials';
import { partyPower, partyChars } from '../engine/power';
import { errorText } from '../store';
import { MonsterArt } from '../components/MonsterArt';

type Tab = 'hunts' | 'codex' | 'gather';

const TIER_LABEL: Record<string, string> = { normal: '일반', danger: '위험', elite: '정예', rare: '희귀', boss: '보스' };
const TIER_COLOR: Record<string, string> = { normal: '#8fd0a3', danger: '#d9b96a', elite: '#c98fd6', rare: '#7fd0e0', boss: '#e08573' };

function MonsterRow({ mon, encountered, onClick, selected }: { mon: MonsterDef; encountered: boolean; onClick: () => void; selected: boolean }) {
  return (
    <button
      className={`row ${selected ? 'selected' : ''}`}
      style={{ background: selected ? 'rgba(217,185,106,.1)' : 'transparent', border: 'none', width: '100%', textAlign: 'left', cursor: 'pointer', color: 'inherit' }}
      onClick={onClick}
      data-testid={`monster-${mon.id}`}
    >
      <span className="monster-glyph" style={{ color: encountered ? TIER_COLOR[mon.tier] : 'var(--muted)' }}>{encountered ? mon.glyph : '?'}</span>
      <span className="grow ellipsis">{encountered ? mon.name : '미조우'}</span>
      <span className="tag" style={{ color: TIER_COLOR[mon.tier] }}>{TIER_LABEL[mon.tier]}</span>
    </button>
  );
}

export function FieldScreen() {
  const { state, set, go, toast, beginBattle, autoHunt, setAutoHunt, focusHunt, setFocusHunt } = useStore();
  const [tab, setTab] = useState<Tab>('hunts');
  const [selected, setSelected] = useState<string>(focusHunt ?? 'hunt_normal');
  const [codexSel, setCodexSel] = useState<string>(BOSS.id);
  const [clock, setClock] = useState(Date.now());
  const pending = useRef(false);

  useEffect(() => {
    const t = window.setInterval(() => setClock(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, []);

  useEffect(() => {
    if (focusHunt) { setSelected(focusHunt); setTab('hunts'); setFocusHunt(null); }
  }, [focusHunt, setFocusHunt]);

  const rng = useMemo(() => createRandom(randomSeed()), []);
  const ground = HUNTS.find((h) => h.id === selected) ?? HUNTS[0];
  const power = partyPower(state, state.battleSize ?? 3);
  const partySize = partyChars(state, state.battleSize ?? 3).length;
  const boss = bossInfo(state);
  const explored = explorationOf(state);
  const autoUnlocked = canAuto(state.account.level);
  const huntRemain = spawnRemaining(state, ground.id, clock);
  const selectedMonsters = useMemo(() => {
    const ids = ground.groups.flatMap((g) => g.members.map(([id]) => id));
    return [...new Set(ids)].map((id) => MONSTERS.find((m) => m.id === id)).filter(Boolean) as MonsterDef[];
  }, [ground]);

  const ensure = () => {
    if (partySize === 0) {
      const s = autoParty(state, state.battleSize ?? 3);
      set(s);
      toast('보유 카드로 군단을 자동 편성했습니다.');
      return s;
    }
    return state;
  };

  const startHunt = (groundId: string) => {
    const base = ensure();
    const now = Date.now();
    const r = enterHunt(base, groundId, now);
    if (!r.ok) {
      toast(r.message ?? errorText(r.error), true);
      return;
    }
    set(r.state);
    const enc = rollEncounter(groundId, rng);
    if (!enc) { toast('조우를 생성할 수 없습니다.', true); return; }
    beginBattle(enc, autoHunt && autoUnlocked);
  };

  const startBoss = () => {
    const base = ensure();
    const now = Date.now();
    const r = enterBoss(base, now);
    if (!r.ok) {
      toast(r.message ?? errorText(r.error), true);
      return;
    }
    set(r.state);
    beginBattle(bossEncounter(), autoHunt && autoUnlocked);
  };

  // 자동사냥 — 쿨타임이 끝나면 같은 사냥터를 자동으로 반복한다.
  useEffect(() => {
    if (!autoHunt || !autoUnlocked || partySize === 0) return;
    if (huntRemain > 0) return;
    if (pending.current) return;
    pending.current = true;
    const t = window.setTimeout(() => {
      pending.current = false;
      startHunt(ground.id);
    }, 600);
    return () => { window.clearTimeout(t); pending.current = false; };
  }, [autoHunt, autoUnlocked, partySize, huntRemain, ground.id]);

  const doGather = (nodeId: string) => {
    const r = gather(state, nodeId, rng, Date.now());
    if (!r.ok) { toast(r.message ?? errorText(r.error), true); return; }
    set(r.state);
    const names = Object.entries(r.data.materials).map(([id, q]) => `${MATERIAL_BY_ID[id]?.name ?? id} ×${q}`).join(' · ');
    toast(`채집 — ${names}`);
  };

  const selectedMonster = MONSTERS.find((m) => m.id === codexSel) ?? BOSS;

  return (
    <div className="body two" data-testid="field">
      <div className="panel scroll" data-testid="field-left">
        <div className="panel-title">초록빛 고대 숲 <span className="sub">V6.3 · 1지역</span></div>
        <div className="tiny muted">{REGION.lore}</div>
        <div className="rowflex" style={{ justifyContent: 'space-between' }}>
          <span className="tiny muted">지역 탐험도</span>
          <span className="tiny gold num">{explored}%</span>
        </div>
        <div className="progress"><i style={{ width: `${explored}%` }} /></div>
        <div className="rowflex wrap" style={{ gap: 5 }}>
          {explorationRewards(state).map((r) => (
            <button
              key={r.pct}
              className={`btn tiny-btn ${r.claimed ? 'ghost' : explored >= r.pct ? 'primary' : ''}`}
              disabled={r.claimed || explored < r.pct}
              onClick={() => {
                const res = claimExploration(state, r.pct, Date.now());
                if (res.ok) { set(res.state); toast(`탐험도 ${r.pct}% 보상 수령`); }
                else toast(errorText(res.error), true);
              }}
              title={r.desc}
            >
              {r.claimed ? `${r.pct}% 완료` : `${r.pct}%`}
            </button>
          ))}
        </div>
        <div className="tiny muted">보상: {EXPLORATION_REWARDS.map((r) => `${r.pct}% ${r.desc}`).join(' / ')}</div>

        <div className="rule" />
        <div className="section-label">군단 전투력</div>
        <div className="rowflex" style={{ justifyContent: 'space-between' }}>
          <span className="gold num" style={{ fontFamily: 'var(--serif)', fontSize: 'var(--fs-xl)' }}>{power.toLocaleString()}</span>
          <span className="tiny muted">{partySize}인 출전 · {state.battleSize}대{state.battleSize}</span>
        </div>
        <div className="rowflex" style={{ gap: 6 }}>
          <button className="btn tiny-btn" onClick={() => go('party')}>군단 편성</button>
          <button className="btn tiny-btn ghost" onClick={() => go('relics')}>유물 장착</button>
        </div>

        <div className="rule" />
        <div className="rowflex" style={{ justifyContent: 'space-between' }}>
          <div className="section-label">자동사냥</div>
          <span className={`tag ${autoUnlocked ? 'gold' : ''}`}>{autoUnlocked ? 'Lv.10 해금' : `Lv.10 해금 (현재 Lv.${state.account.level})`}</span>
        </div>
        <button
          className={`btn ${autoHunt ? 'primary' : ''} wide`}
          disabled={!autoUnlocked}
          onClick={() => setAutoHunt(!autoHunt)}
          data-testid="auto-hunt"
        >
          {autoHunt ? '자동사냥 중지' : '자동사냥 시작'}
        </button>
        <div className="tiny muted">
          {autoHunt ? `자동사냥 중 · ${ground.name} · 다음 출현 ${huntRemain}초` : '전투 패배·중지 시 멈춥니다. 수동 전투로 언제든 전환할 수 있습니다.'}
        </div>

        <div className="rule" />
        <div className="section-label">필드 보스</div>
        <div className="notice-item" style={{ borderColor: boss.unlocked ? 'rgba(224,133,115,.6)' : undefined }}>
          <div className="t">{BOSS_ZONE.name}</div>
          <div className="d">{BOSS.name} · 권장 전투력 {BOSS_ZONE.recommendedPower.toLocaleString()}</div>
          <div className="rowflex" style={{ justifyContent: 'space-between' }}>
            <span className="tag">{boss.unlocked ? `출현 대기 ${boss.remaining}초` : `정예 ${boss.eliteKills}/2`}</span>
            <button className="btn tiny-btn primary" disabled={!boss.unlocked || boss.remaining > 0} onClick={startBoss} data-testid="boss-enter">보스 도전</button>
          </div>
          <div className="tiny muted">처치 {boss.kills}회 · 최단 {boss.bestRounds ?? '—'}라운드</div>
        </div>
        <div className="hint">보스는 정예 몬스터 2회 처치 후 출현합니다. 처치 시 UR/LR 유물과 보스 전용 재료를 지급합니다.</div>
        <div className="tiny muted">숨겨진 장소: {state.fieldProgress.hiddenFound ? `발견 — ${HIDDEN_SPOT.name}` : `탐험도 ${HIDDEN_SPOT.requiredExploration}%에서 발견`}</div>
      </div>

      <div className="panel" style={{ overflow: 'hidden' }}>
        <div className="chips">
          <button className={`chip ${tab === 'hunts' ? 'on' : ''}`} onClick={() => setTab('hunts')}>사냥터</button>
          <button className={`chip ${tab === 'codex' ? 'on' : ''}`} onClick={() => setTab('codex')}>몬스터 도감</button>
          <button className={`chip ${tab === 'gather' ? 'on' : ''}`} onClick={() => setTab('gather')}>채집·보물</button>
        </div>

        {tab === 'hunts' && (
          <div className="field-map" data-testid="field-map">
            <button className={`hunt-node ${selected === 'hunt_normal' ? 'on' : ''}`} style={{ left: '24%', top: '30%' }} onClick={() => setSelected('hunt_normal')} data-testid="node-hunt_normal">
              <span className="n">이끼 낀 숲길</span>
              <span className="d">일반 · {HUNTS[0].recommendedPower.toLocaleString()}</span>
              <span className="d">{spawnRemaining(state, 'hunt_normal', clock)}초</span>
            </button>
            <button className={`hunt-node ${selected === 'hunt_danger' ? 'on' : ''}`} style={{ left: '66%', top: '26%' }} onClick={() => setSelected('hunt_danger')} data-testid="node-hunt_danger">
              <span className="n">뿌리 깊은 습지</span>
              <span className="d">위험 · {HUNTS[1].recommendedPower.toLocaleString()}</span>
              <span className="d">{spawnRemaining(state, 'hunt_danger', clock)}초</span>
            </button>
            <button className={`hunt-node ${selected === 'hunt_elite' ? 'on' : ''}`} style={{ left: '28%', top: '70%' }} onClick={() => setSelected('hunt_elite')} data-testid="node-hunt_elite">
              <span className="n">잊힌 제단</span>
              <span className="d">정예 · {HUNTS[2].recommendedPower.toLocaleString()}</span>
              <span className="d">{spawnRemaining(state, 'hunt_elite', clock)}초</span>
            </button>
            <button className={`hunt-node boss-node ${selected === BOSS_ZONE.id ? 'on' : ''}`} style={{ left: '68%', top: '66%' }} onClick={() => setSelected(BOSS_ZONE.id)} data-testid="node-boss">
              <span className="n">뿌리 심장부</span>
              <span className="d">필드 보스</span>
              <span className={boss.unlocked ? 'd' : 'lock'}>{boss.unlocked ? `${boss.remaining}초` : `정예 ${boss.eliteKills}/2`}</span>
            </button>
          </div>
        )}

        {tab === 'hunts' && (
          <div className="panel" style={{ padding: 'var(--sp)', gap: 6, flex: '0 0 auto', maxHeight: '46%', overflowY: 'auto' }}>
            {selected === BOSS_ZONE.id ? (
              <>
                <div className="rowflex" style={{ justifyContent: 'space-between' }}>
                  <div>
                    <div className="section-label">필드 보스</div>
                    <div style={{ fontFamily: 'var(--serif)', fontSize: 'var(--fs-lg)' }}>{BOSS.name}</div>
                  </div>
                  <span className="tag red">권장 {BOSS_ZONE.recommendedPower.toLocaleString()}</span>
                </div>
                <div className="tiny muted">{BOSS.desc}</div>
                <div className="rowflex wrap" style={{ gap: 4 }}>
                  <span className="tag">체력 {BOSS.hp.toLocaleString()}</span>
                  <span className="tag">공격 {BOSS.atk}</span>
                  <span className="tag">방어 {BOSS.def}</span>
                  <span className="tag">속성 {BOSS.attribute}</span>
                </div>
                <div className="tiny muted">패턴: 강공격 예고 · 체력 구간별 보호막/부하 소환 · 약점 노출 · 광폭화 · 회복 방해</div>
                <div className="rowflex" style={{ gap: 6 }}>
                  <button className="btn primary" disabled={!boss.unlocked || boss.remaining > 0} onClick={startBoss}>보스 도전</button>
                  <button className="btn tiny-btn ghost" onClick={() => { setTab('codex'); setCodexSel(BOSS.id); }}>공략 정보</button>
                </div>
              </>
            ) : (
              <>
                <div className="rowflex" style={{ justifyContent: 'space-between', flexWrap: 'wrap' }}>
                  <div>
                    <div className="section-label">{ground.difficulty} 사냥터</div>
                    <div style={{ fontFamily: 'var(--serif)', fontSize: 'var(--fs-lg)' }}>{ground.name}</div>
                  </div>
                  <div className="rowflex wrap" style={{ gap: 4 }}>
                    <span className="tag">권장 {ground.recommendedPower.toLocaleString()}</span>
                    <span className="tag">재출현 {ground.respawnSec}초</span>
                    <span className="tag">희귀 {(ground.rareChance * 100).toFixed(0)}%</span>
                  </div>
                </div>
                <div className="tiny muted hide-sm">{ground.desc}</div>
                <div className="rowflex wrap hide-sm" style={{ gap: 4 }}>
                  {selectedMonsters.map((m) => (
                    <button key={m.id} className="monster-chip" onClick={() => { setTab('codex'); setCodexSel(m.id); }} title="도감에서 드롭 확인">
                      <span className="monster-glyph">{m.glyph}</span>{m.name}
                    </button>
                  ))}
                </div>
                <div className="rowflex wrap" style={{ gap: 6 }}>
                  <button className="btn primary" disabled={huntRemain > 0} onClick={() => startHunt(ground.id)} data-testid="hunt-start">
                    {huntRemain > 0 ? `재출현 ${huntRemain}초` : '사냥 시작'}
                  </button>
                  <button className="btn tiny-btn" onClick={() => setTab('gather')}>채집 장소</button>
                  <span className="tiny muted">누적 {state.fieldProgress.hunts[ground.id] ?? 0}회 · 보물상자 {ground.chest}등급 {((ground.tier === 'elite' ? 0.5 : ground.tier === 'danger' ? 0.3 : 0.18) * 100).toFixed(0)}%</span>
                </div>
              </>
            )}
          </div>
        )}

        {tab === 'codex' && (
          <>
            <div className="rowflex" style={{ justifyContent: 'space-between' }}>
              <div className="section-label">몬스터 도감 {Object.keys(state.monsterCodex).length} / {MONSTERS.length}</div>
              <span className="tiny muted">조우 시 자동 등록 · 드롭 정보 표시</span>
            </div>
            <div className="body two" style={{ flex: 1, minHeight: 0, gap: 8 }}>
              <div className="scroll-y" style={{ maxHeight: '100%' }}>
                {MONSTERS.map((m) => (
                  <MonsterRow
                    key={m.id}
                    mon={m}
                    encountered={!!state.monsterCodex[m.id]}
                    selected={codexSel === m.id}
                    onClick={() => setCodexSel(m.id)}
                  />
                ))}
              </div>
              <div className="scroll-y stack" style={{ gap: 6 }}>
                <div className="rowflex" style={{ justifyContent: 'space-between' }}>
                  <div style={{ fontFamily: 'var(--serif)', fontSize: 'var(--fs-lg)' }}>{state.monsterCodex[selectedMonster.id] ? selectedMonster.name : '미조우 몬스터'}</div>
                  <span className="tag" style={{ color: TIER_COLOR[selectedMonster.tier] }}>{TIER_LABEL[selectedMonster.tier]}</span>
                </div>
                {state.monsterCodex[selectedMonster.id] ? (
                  <>
                    <div className="monster-portrait" style={{ width: 'clamp(54px,12vh,110px)', aspectRatio: '1/1', borderRadius: 10, overflow: 'hidden', border: '1px solid var(--panel-line)' }}>
                      <MonsterArt mon={selectedMonster} />
                    </div>
                    <div className="tiny muted">{selectedMonster.desc}</div>
                    <div className="rowflex wrap" style={{ gap: 4 }}>
                      <span className="tag">Lv.{selectedMonster.level}</span>
                      <span className="tag">체력 {selectedMonster.hp.toLocaleString()}</span>
                      <span className="tag">공격 {selectedMonster.atk}</span>
                      <span className="tag">방어 {selectedMonster.def}</span>
                      <span className="tag">{selectedMonster.attribute}</span>
                      <span className="tag">처치 {state.monsterCodex[selectedMonster.id].kills}회</span>
                    </div>
                    <div className="section-label">스킬</div>
                    {selectedMonster.skills.map((s) => (
                      <div key={s.name} className="tiny"><span className="gold">{s.name}</span> — {s.desc}</div>
                    ))}
                    <div className="section-label">드롭 테이블</div>
                    <div className="tiny muted">유물 {(selectedMonster.relicDropPct * 100).toFixed(0)}% · 등급 보정 +{selectedMonster.gradeBoost ?? 0}</div>
                    {selectedMonster.drops.map((d) => (
                      <div key={d.material} className="kv">
                        <span className="k">{MATERIAL_BY_ID[d.material!]?.name}</span>
                        <span className="v">{(d.chance * 100).toFixed(0)}% · {d.min}~{d.max}</span>
                      </div>
                    ))}
                    <div className="tiny muted">출현: {HUNTS.filter((h) => h.groups.some((g) => g.members.some(([id]) => id === selectedMonster.id))).map((h) => h.name).join(' · ') || BOSS_ZONE.name}</div>
                  </>
                ) : (
                  <div className="small muted">아직 조우하지 않은 몬스터입니다. 해당 사냥터에서 전투하면 자동으로 도감에 등록됩니다.</div>
                )}
              </div>
            </div>
          </>
        )}

        {tab === 'gather' && (
          <div className="scroll-y stack" style={{ gap: 6 }}>
            <div className="section-label">채집 장소 (무료 · 쿨타임 재생성)</div>
            {Object.values(GATHER_BY_ID).map((node) => {
              const remain = gatherRemaining(state, node.id, clock);
              return (
                <div key={node.id} className="notice-item">
                  <div className="rowflex" style={{ justifyContent: 'space-between' }}>
                    <div className="t">{node.glyph} {node.name}</div>
                    <span className="tag">{remain > 0 ? `${remain}초` : '채집 가능'}</span>
                  </div>
                  <div className="d">{node.desc}</div>
                  <div className="rowflex" style={{ justifyContent: 'space-between', gap: 6 }}>
                    <span className="tiny muted">{node.yields.map((y) => `${MATERIAL_BY_ID[y.material]?.name} ${(y.chance * 100).toFixed(0)}%`).join(' · ')}</span>
                    <button className="btn tiny-btn primary" disabled={remain > 0} onClick={() => doGather(node.id)} data-testid={`gather-${node.id}`}>채집</button>
                  </div>
                </div>
              );
            })}
            <div className="section-label">보물상자 (열쇠·과금 없이 무료 개봉)</div>
            <div className="tiny muted">{CHESTS.map((c) => `${c.name}: 유물 ${(c.relicChance * 100).toFixed(0)}%`).join(' · ')}. 사냥 승리 시 확률적으로 발견되며 즉시 무료로 열립니다.</div>
            <div className="tiny muted">발견 {state.fieldProgress.chestsOpened}회 · 숨겨진 장소 {state.fieldProgress.hiddenFound ? '발견' : '미발견'}</div>
          </div>
        )}
      </div>
    </div>
  );
}
