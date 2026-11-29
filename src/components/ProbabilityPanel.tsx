// 확률 안내 — 실제 코드 상수/데이터와 100% 같은 값을 표시한다.
import { useState } from 'react';
import { CHARACTERS, GRADES } from '../data/characters';
import { AWAKEN_STEPS, ESSENCE_AWAKEN_COST, FUSION_RULES, GENESIS, GRADE_META, GRADE_META_BY, perCharacterRate, SUMMON_COST } from '../data/config';
import { MONSTERS, BOSS } from '../data/monsters';
import { HUNTS, CHESTS, GATHER_NODES, EXPLORATION_REWARDS } from '../data/field';
import { RELICS, RELIC_GRADE_RATES, RELIC_SETS } from '../data/relics';
import { MATERIALS } from '../data/materials';
import { AFFINITY_ADVANTAGE, AFFINITY_DISADVANTAGE, AUTO_UNLOCK_LEVEL, DAMAGE_COEF, HEAL_CAP_PCT, MAX_ROUNDS } from '../engine/combat';

type Tab = 'summon' | 'grow' | 'field' | 'relic';

export function ProbabilityPanel({ compact = false }: { compact?: boolean }) {
  const [tab, setTab] = useState<Tab>('summon');
  return (
    <div className="stack" data-testid="probability-panel">
      <div className="chips">
        <button className={`chip ${tab === 'summon' ? 'on' : ''}`} onClick={() => setTab('summon')}>소환</button>
        <button className={`chip ${tab === 'grow' ? 'on' : ''}`} onClick={() => setTab('grow')}>합성·각성</button>
        <button className={`chip ${tab === 'field' ? 'on' : ''}`} onClick={() => setTab('field')}>필드·드롭</button>
        <button className={`chip ${tab === 'relic' ? 'on' : ''}`} onClick={() => setTab('relic')}>유물·재료</button>
      </div>
      <div className={compact ? '' : 'scroll-y'} style={{ maxHeight: compact ? '62dvh' : undefined, display: 'flex', flexDirection: 'column', gap: 10 }}>
        {tab === 'summon' && (
          <>
            <div className="section-label">등급별 소환 확률 (합계 100%)</div>
            <table className="tbl">
              <thead><tr><th>등급</th><th>수량</th><th>등급 확률</th><th>1종당 확률</th></tr></thead>
              <tbody>
                {GRADE_META.map((g) => (
                  <tr key={g.grade}>
                    <td style={{ color: g.color }}>{g.grade} · {g.label}</td>
                    <td className="num">{g.count}종</td>
                    <td className="num gold">{g.ratePct}%</td>
                    <td className="num">{g.summonable ? `${perCharacterRate(g.grade).toFixed(3)}%` : '0% (소환 불가)'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="kv"><span className="k">1회 소환</span><span className="v">파편 {SUMMON_COST.single.shards} 또는 소환권 1</span></div>
            <div className="kv"><span className="k">10회 소환</span><span className="v">파편 {SUMMON_COST.ten.shards.toLocaleString()} 또는 소환권 10</span></div>
            <div className="hint">LR 태초 아르케온은 소환 풀에서 제외(0%)됩니다. UR 중복 4장의 태초 전용 합성으로만 획득합니다. 결제 여부에 따른 확률 차등은 없습니다.</div>
            <div className="section-label">캐릭터별 확률 ({CHARACTERS.length}종)</div>
            <div className="two-col-list">
              {GRADES.map((grade) => (
                <div key={grade} className="notice-item">
                  <div className="t" style={{ color: GRADE_META_BY[grade].color }}>{grade} · {GRADE_META_BY[grade].label} ({GRADE_META_BY[grade].ratePct}%)</div>
                  <div className="d">
                    {CHARACTERS.filter((c) => c.grade === grade).map((c) => `${c.name} ${c.grade === 'LR' ? '0%' : `${perCharacterRate(grade).toFixed(3)}%`}`).join(' · ')}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {tab === 'grow' && (
          <>
            <div className="section-label">승급 합성 (N→UR)</div>
            <table className="tbl">
              <thead><tr><th>구간</th><th>재료</th><th>성공률</th><th>실패 시</th></tr></thead>
              <tbody>
                {FUSION_RULES.map((r) => (
                  <tr key={r.from}><td>{r.from} → {r.to}</td><td className="num">{r.materials}장</td><td className="num gold">{r.successPct}%</td><td>반환 {r.returned} · 소멸 {r.destroyed}</td></tr>
                ))}
              </tbody>
            </table>
            <div className="section-label">태초(LR) 전용 합성 · 천장</div>
            <div className="kv"><span className="k">재료 / 성공률</span><span className="v">UR 중복 {GENESIS.materials}장 · {GENESIS.successPct}%</span></div>
            <div className="kv"><span className="k">실패 시</span><span className="v">{GENESIS.returned}장 반환 · {GENESIS.destroyed}장 소멸</span></div>
            <div className="kv"><span className="k">천장</span><span className="v">{GENESIS.pityThreshold}회 연속 실패 후 {GENESIS.pityThreshold + 1}번째 확정 (확정에도 4장 필요)</span></div>
            <div className="section-label">각성</div>
            <table className="tbl">
              <thead><tr><th>단계</th><th>필요 중복(일반)</th><th>각성의 정수(UR/LR)</th><th>성공률</th></tr></thead>
              <tbody>
                {AWAKEN_STEPS.map((s, i) => (
                  <tr key={s.from}><td>{s.from}성 → {s.to}성</td><td className="num">{s.materials}장</td><td className="num">{ESSENCE_AWAKEN_COST[i]}개</td><td className="num gold">{s.successPct}%</td></tr>
                ))}
              </tbody>
            </table>
            <div className="hint">최초 획득 카드 1장은 영구 보호되어 합성·각성 재료로 쓰이지 않습니다. 각성은 최대 5성입니다.</div>
          </>
        )}

        {tab === 'field' && (
          <>
            <div className="section-label">사냥터·재출현</div>
            <table className="tbl">
              <thead><tr><th>사냥터</th><th>난이도</th><th>재출현</th><th>희귀 출현</th><th>보상 배율</th><th>보물상자</th></tr></thead>
              <tbody>
                {HUNTS.map((h) => (
                  <tr key={h.id}><td>{h.name}</td><td>{h.difficulty}</td><td className="num">{h.respawnSec}초</td><td className="num">{(h.rareChance * 100).toFixed(0)}%</td><td className="num">×{h.dropMul.toFixed(1)}</td><td>{h.chest}</td></tr>
                ))}
              </tbody>
            </table>
            <div className="section-label">유물 드롭 등급 확률 (드롭 발생 시)</div>
            <div className="rowflex wrap" style={{ gap: 6 }}>
              {RELIC_GRADE_RATES.map((r) => <span className="tag" key={r.grade} style={{ color: GRADE_META_BY[r.grade].color }}>{r.grade} {r.pct}%</span>)}
            </div>
            <div className="hint">몬스터별 '유물이 떨어질 확률'과 '떨어진 유물의 등급 확률'은 분리되어 있습니다. 정예·희귀·보스는 상위 등급 보정이 적용됩니다.</div>
            <div className="section-label">몬스터 드롭 (20종 + 보스)</div>
            <div className="scroll-y" style={{ maxHeight: '32dvh' }}>
              <table className="tbl compact">
                <thead><tr><th>몬스터</th><th>등급</th><th>유물 확률</th><th>재료 드롭</th></tr></thead>
                <tbody>
                  {[...MONSTERS].map((m) => (
                    <tr key={m.id}>
                      <td>{m.name}</td>
                      <td>{m.tier === 'boss' ? '보스' : m.tier === 'elite' ? '정예' : m.tier === 'rare' ? '희귀' : m.tier === 'danger' ? '위험' : '일반'}</td>
                      <td className="num gold">{(m.relicDropPct * 100).toFixed(0)}%</td>
                      <td className="tiny">{m.drops.map((d) => `${MATERIALS.find((x) => x.id === d.material)?.name} ${(d.chance * 100).toFixed(0)}%`).join(' · ')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="section-label">보물상자 (무료 개봉 · 열쇠 없음)</div>
            <table className="tbl compact">
              <thead><tr><th>상자</th><th>유물 확률</th><th>골드</th><th>소환권</th></tr></thead>
              <tbody>
                {CHESTS.map((c) => (
                  <tr key={c.grade}><td>{c.name}</td><td className="num">{(c.relicChance * 100).toFixed(0)}%</td><td className="num">{c.gold[0]}~{c.gold[1]}</td><td className="num">{(c.ticketChance * 100).toFixed(0)}%</td></tr>
                ))}
              </tbody>
            </table>
            <div className="section-label">채집 장소</div>
            <div className="tiny muted">
              {GATHER_NODES.map((n) => `${n.name}(${n.cooldownSec}초)`).join(' · ')}
            </div>
            <div className="section-label">지역 탐험도 보상</div>
            <div className="tiny muted">{EXPLORATION_REWARDS.map((r) => `${r.pct}%: ${r.desc}`).join(' / ')}</div>
            <div className="hint">필드 보스 「{BOSS.name}」은 정예 몬스터 2회 처치 후 출현하며, 처치 시 UR/LR 유물과 보스 전용 재료를 지급합니다.</div>
          </>
        )}

        {tab === 'relic' && (
          <>
            <div className="section-label">유물 드롭 등급 확률</div>
            <table className="tbl">
              <tbody>
                {RELIC_GRADE_RATES.map((r) => (
                  <tr key={r.grade}><td style={{ color: GRADE_META_BY[r.grade].color }}>{r.grade}</td><td className="num gold">{r.pct}%</td></tr>
                ))}
              </tbody>
            </table>
            <div className="section-label">프로토타입 공개 범위</div>
            <div className="kv"><span className="k">유물</span><span className="v">{RELICS.length}종 (목표 300종)</span></div>
            <div className="kv"><span className="k">제작 재료</span><span className="v">{MATERIALS.length}종 (목표 120종 이상)</span></div>
            <div className="kv"><span className="k">유물 세트</span><span className="v">{RELIC_SETS.length}세트 · 2/4/6세트 효과 구현</span></div>
            <div className="kv"><span className="k">제작 성공</span><span className="v">확정 성공 (실패로 재료 소멸 없음)</span></div>
            <div className="section-label">재료 등급별 획득처</div>
            <table className="tbl compact">
              <thead><tr><th>등급</th><th>재료</th><th>주요 획득처</th></tr></thead>
              <tbody>
                {GRADES.map((g) => {
                  const list = MATERIALS.filter((m) => m.grade === g);
                  return (
                    <tr key={g}>
                      <td style={{ color: GRADE_META_BY[g].color }}>{g}</td>
                      <td className="tiny">{list.map((m) => m.name).join(' · ')}</td>
                      <td className="tiny">{list.flatMap((m) => m.hunts.map((h) => HUNTS.find((x) => x.id === h)?.name ?? h)).filter((v, i, a) => a.indexOf(v) === i).join(' · ')}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <div className="section-label">전투 규칙 공개값</div>
            <div className="kv"><span className="k">피해 계수</span><span className="v">×{DAMAGE_COEF.toFixed(2)}</span></div>
            <div className="kv"><span className="k">속성 상성</span><span className="v">유리 ×{AFFINITY_ADVANTAGE} · 불리 ×{AFFINITY_DISADVANTAGE}</span></div>
            <div className="kv"><span className="k">회복 상한</span><span className="v">라운드당 최대 체력 {HEAL_CAP_PCT}%</span></div>
            <div className="kv"><span className="k">전투 상한</span><span className="v">{MAX_ROUNDS}라운드 (초과 시 잔여 체력 판정)</span></div>
            <div className="kv"><span className="k">자동전투 해금</span><span className="v">계정 Lv.{AUTO_UNLOCK_LEVEL} (무료)</span></div>
            <div className="hint">미구현 항목은 확률을 공개하지 않습니다 — 유물 강화·분해·재료 가공, 유물 300종·재료 120종·몬스터 300종·지역 10개, 음악·효과음은 4단계 이후 구현 후 공개합니다.</div>
          </>
        )}
      </div>
    </div>
  );
}
