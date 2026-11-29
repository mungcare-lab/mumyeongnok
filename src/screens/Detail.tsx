import { useStore } from '../store';
import { CHARACTER_BY_ID, skillCountOf } from '../data/characters';
import type { Skill } from '../data/characters';
import { AWAKEN_STAT_PCT, GRADE_META_BY, SKILL_COUNT } from '../data/config';
import { COLLECTIONS } from '../data/collections';
import { availableDupes, awakeStep, collectionProgress, ownedCount } from '../engine/game';
import { CardArt } from '../components/CardArt';
import { GradeTag } from '../components/CardTile';

const KIND_LABEL: Record<Skill['kind'], string> = {
  basic: '기본 공격',
  active: '액티브',
  ultimate: '궁극기',
  passive: '패시브',
  team: '팀 기여',
};

function StatBar({ label, value, max, unit }: { label: string; value: number; max: number; unit?: string }) {
  return (
    <div className="stat-row">
      <span className="muted">{label}</span>
      <div className="stat-track"><div className="stat-fill" style={{ width: `${Math.min(100, (value / max) * 100)}%` }} /></div>
      <span className="stat-val">{value}{unit}</span>
    </div>
  );
}

export function DetailScreen() {
  const { state, detailId, go } = useStore();
  const ch = CHARACTER_BY_ID[detailId ?? 1];
  if (!ch) return <div className="panel">카드를 찾을 수 없습니다.</div>;
  const stack = state.cards[String(ch.id)];
  const count = ownedCount(state, ch.id);
  const dupes = availableDupes(state, ch.id);
  const stars = stack?.stars ?? 0;
  const meta = GRADE_META_BY[ch.grade];
  const aw = awakeStep(state, ch.id);
  const s = ch.stats;
  const expectedRemain = Math.max(1, count - Math.min(dupes, 4));
  const relatedCols = COLLECTIONS.filter((c) => c.memberIds.includes(ch.id));
  const registered = state.collection.registered.includes(ch.id);

  return (
    <div className="detail-grid">
      <div className="stack" style={{ minHeight: 0 }}>
        <div className="detail-art" style={{ flex: 1 }}>
          <CardArt ch={ch} />
          <div className="card-shade" />
          <div style={{ position: 'absolute', top: 16, left: 16, right: 16 }} className="rowflex">
            <span className="tag" style={{ color: meta.color, borderColor: `${meta.color}88`, background: 'rgba(6,16,13,.7)' }}>{ch.grade} · {meta.label}</span>
            <div className="grow" />
            {count > 0 && <span className="tag gold" style={{ background: 'rgba(6,16,13,.7)' }}>🔒 영구 보유</span>}
          </div>
          <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: '18px 20px', background: 'linear-gradient(180deg, transparent, rgba(6,16,13,.92))' }}>
            <div className="hero-name" style={{ fontSize: 44 }}>{ch.name}</div>
            <div className="small muted">{ch.job} · {ch.attribute} 속성 · {ch.race} · {ch.position}</div>
            <div className="rowflex" style={{ marginTop: 8, gap: 10 }}>
              <span className="tiny muted">각성</span>
              <div className="pips">
                {[1, 2, 3, 4, 5].map((n) => <span key={n} className={`pip ${stars >= n ? 'on' : ''}`} />)}
              </div>
              <span className="tiny gold">{stars}성 (+{AWAKEN_STAT_PCT[stars]}%)</span>
            </div>
          </div>
        </div>
        <div className="panel" style={{ gap: 10 }}>
          <div className="rowflex" style={{ justifyContent: 'space-between' }}>
            <span className="section-label">획득 방법</span>
            <span className="tiny gold">{ch.grade === 'LR' ? '태초 전용 합성(UR 4장)' : '소환 · 승급 합성'}</span>
          </div>
          <div className="rowflex" style={{ justifyContent: 'space-between' }}>
            <span className="section-label">컬렉션 등록</span>
            <span className="tiny gold">{registered ? '등록됨 · 무소모' : '미등록'}</span>
          </div>
          <div className="rowflex" style={{ justifyContent: 'space-between' }}>
            <span className="section-label">보호 여부</span>
            <span className="tiny gold">{count > 0 ? '최초 1장 보호 중 (해제 불가)' : '미보유'}</span>
          </div>
          <div className="rowflex" style={{ justifyContent: 'space-between' }}>
            <span className="section-label">고유 능력치</span>
            <span className="tiny gold">{ch.uniqueStat.name} {ch.uniqueStat.value}</span>
          </div>
        </div>
      </div>

      <div className="panel scroll">
        <div className="rowflex" style={{ gap: 14 }}>
          <GradeTag grade={ch.grade} />
          <span className="tag">{ch.type}</span>
          <span className="tag gold">{ch.position}</span>
          {ch.collectionRatio && <span className="tag">동급 전투형 대비 {ch.collectionRatio}%</span>}
          {ch.type === '컬렉션형' && <span className="tag">컬렉션 특화</span>}
          <div className="grow" />
          <span className="tiny muted">스킬 {skillCountOf(ch)}개 / 기준 {ch.type === '컬렉션형' ? 5 : SKILL_COUNT[ch.grade]}개</span>
        </div>

        {/* #23558 UI 6요소 */}
        <div>
          <div className="section-label" style={{ marginBottom: 10 }}>보유 현황 · 보호 카드 제외</div>
          <div className="protect-grid">
            <div className="protect-cell"><div className="k">전체 보유</div><div className="v">{count}장</div></div>
            <div className="protect-cell"><div className="k">🔒 영구 보유</div><div className="v">{count > 0 ? 1 : 0}장</div></div>
            <div className="protect-cell"><div className="k">합성 가능</div><div className="v">{dupes}장</div></div>
            <div className="protect-cell"><div className="k">각성 재료 가능</div><div className="v">{dupes}장</div></div>
            <div className="protect-cell"><div className="k">보호 카드</div><div className="v">{count > 0 ? '🔒 1' : '—'}</div></div>
            <div className="protect-cell"><div className="k">합성 후 예상 잔여</div><div className="v">{expectedRemain}장</div></div>
          </div>
          <div className="tiny muted" style={{ marginTop: 8 }}>
            최초 획득 1장은 자동·수동·일괄 합성에서 선택할 수 없고 항상 보존됩니다. 전투·군단 편성에는 그대로 쓸 수 있습니다.
          </div>
        </div>

        <div className="rule" />
        <div className="section-label">기본 능력치</div>
        <div className="stack" style={{ gap: 8 }}>
          <StatBar label="최대 체력" value={s.hp} max={4410} />
          <StatBar label="공격력" value={s.atk} max={483} />
          <StatBar label="방어력" value={s.def} max={320} />
          <StatBar label="행동 속도" value={s.spd} max={137} />
        </div>
        <div className="rowflex wrap" style={{ gap: '8px 26px', fontSize: 15, color: 'var(--muted)' }}>
          <span>치명타 <b className="gold">{s.crit}%</b></span>
          <span>치명타 피해 <b className="gold">{s.crit_dmg}%</b></span>
          <span>명중 <b className="gold">{s.acc}%</b></span>
          <span>회피 <b className="gold">{s.eva}%</b></span>
          <span>상태 적중 <b className="gold">{s.eff_hit}%</b></span>
          <span>상태 저항 <b className="gold">{s.eff_res}%</b></span>
          <span>전투력 지수 <b className="gold">{ch.powerIndex}</b></span>
        </div>

        <div className="rule" />
        <div className="rowflex" style={{ justifyContent: 'space-between' }}>
          <div className="section-label">전체 스킬 ({ch.skills.length})</div>
          <span className="tiny muted">동일 스킬 피해량만 다른 구성 금지 · 각 스킬 고유명</span>
        </div>
        <div className="stack" style={{ gap: 12 }}>
          {ch.skills.map((sk, i) => (
            <div className="skill" key={`${sk.name}-${i}`}>
              <div className="rowflex" style={{ justifyContent: 'space-between' }}>
                <span className="skill-kind">{KIND_LABEL[sk.kind]}</span>
                <span className="tiny muted">{sk.cooldown ? `쿨타임 ${sk.cooldown}턴` : sk.kind === 'basic' ? '쿨타임 없음' : '—'}</span>
              </div>
              <div className="skill-name">{sk.name}</div>
              <div className="skill-desc">{sk.desc}</div>
              <div className="skill-meta">
                <span>대상 <b>{sk.target}</b></span>
                <span>계수 <b>{sk.coef}</b></span>
                <span>조건 <b>{sk.condition}</b></span>
                <span>지속 <b>{sk.duration}</b></span>
                <span>상태 <b>{sk.status}</b></span>
                <span>연계 <b>{sk.link}</b></span>
              </div>
              <div className="tiny" style={{ color: 'var(--gold-strong)' }}>각성 변화: {sk.awakening.join(' / ')}</div>
            </div>
          ))}
        </div>

        <div className="rule" />
        <div className="section-label">각성 단계</div>
        <div className="stack" style={{ gap: 6 }}>
          {ch.awakening.map((a, i) => (
            <div key={i} className="row" style={{ padding: '8px 0', fontSize: 15, opacity: stars > i ? 1 : 0.72 }}>
              <span className="gold" style={{ width: 20 }}>{stars > i ? '✓' : '·'}</span>
              <span className="grow">{a}</span>
            </div>
          ))}
        </div>
        {count > 0 && !aw.maxed && (
          <div className="tiny muted">
            다음 각성: {aw.stars}→{aw.stars + 1}성 · 성공 {aw.successPct}% · {aw.useEssence ? `각성의 정수 ${aw.needEssence}` : `중복 ${aw.needDupe}장`} · 실패 시 1장만 소멸
          </div>
        )}
        {aw.maxed && <div className="tiny gold">5성 완성 — 최대 각성입니다.</div>}

        <div className="rule" />
        <div className="section-label">컬렉션 ({relatedCols.length})</div>
        <div className="stack" style={{ gap: 8 }}>
          {relatedCols.slice(0, 8).map((c) => (
            <div className="row" key={c.id} style={{ fontSize: 15, padding: '6px 0' }}>
              <span className="grow ellipsis">{c.category} · {c.title}</span>
              <span className="num muted">{collectionProgress(state, c)}/{c.threshold}</span>
            </div>
          ))}
        </div>

        <div className="rowflex" style={{ gap: 12, marginTop: 12 }}>
          <button className="btn primary sm" onClick={() => go('awakening', ch.id)} disabled={count === 0}>각성</button>
          <button className="btn sm" onClick={() => go('fusion')} disabled={ch.grade === 'LR' || count < 2}>합성 재료로</button>
          <button className="btn sm ghost" onClick={() => go('codex')}>도감으로</button>
          <div className="grow" />
          <span className="tiny muted">전투력 {ch.powerIndex} · {ch.flavor.slice(0, 28)}…</span>
        </div>
      </div>
    </div>
  );
}
