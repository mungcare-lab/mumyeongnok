import { useState } from 'react';
import { useStore } from '../store';
import { ATTRIBUTES, CHARACTERS, GRADES } from '../data/characters';
import { GRADE_META_BY } from '../data/config';
import { CardTile } from '../components/CardTile';

export function CodexScreen() {
  const { state, go } = useStore();
  const [grade, setGrade] = useState<string>('ALL');
  const [attr, setAttr] = useState<string>('ALL');
  const [onlyOwned, setOnlyOwned] = useState(false);

  const ownedCount = Object.values(state.cards).filter((c) => c.count > 0).length;
  const list = CHARACTERS.filter(
    (c) =>
      (grade === 'ALL' || c.grade === grade) &&
      (attr === 'ALL' || c.attribute === attr) &&
      (!onlyOwned || (state.cards[String(c.id)]?.count ?? 0) > 0),
  );
  const gradeCounts = GRADES.map((g) => ({
    g,
    owned: CHARACTERS.filter((c) => c.grade === g && (state.cards[String(c.id)]?.count ?? 0) > 0).length,
    total: GRADE_META_BY[g].count,
  }));

  return (
    <div className="body two">
      <div className="panel scroll">
        <div className="panel-title">
          무명록 <span className="sub">50종 전수</span>
        </div>
        <div className="rowflex" style={{ justifyContent: 'space-between' }}>
          <span className="small muted">보유 {ownedCount} / 50 · 등록 {state.collection.registered.length} / 50</span>
          <label className="rowflex" style={{ gap: 8 }}>
            <input type="checkbox" checked={onlyOwned} onChange={(e) => setOnlyOwned(e.target.checked)} style={{ width: 22, height: 22, accentColor: '#e3c489' }} />
            <span className="small">보유만</span>
          </label>
        </div>
        <div className="rule" />
        <div className="section-label">등급</div>
        <div className="chips">
          <button className={`chip ${grade === 'ALL' ? 'on' : ''}`} onClick={() => setGrade('ALL')}>전체</button>
          {GRADES.map((g) => (
            <button key={g} className={`chip ${grade === g ? 'on' : ''}`} onClick={() => setGrade(g)} style={grade === g ? {} : { color: GRADE_META_BY[g].color }}>
              {g}
            </button>
          ))}
        </div>
        <div className="section-label">속성</div>
        <div className="chips">
          <button className={`chip ${attr === 'ALL' ? 'on' : ''}`} onClick={() => setAttr('ALL')}>전체</button>
          {ATTRIBUTES.map((a) => (
            <button key={a} className={`chip ${attr === a ? 'on' : ''}`} onClick={() => setAttr(a)}>{a}</button>
          ))}
        </div>
        <div className="rule" />
        <div className="section-label">등급별 등록</div>
        {gradeCounts.map(({ g, owned, total }) => (
          <div key={g} className="row" style={{ fontSize: 16 }}>
            <span style={{ color: GRADE_META_BY[g].color, width: 46 }}>{g}</span>
            <div className="progress grow"><i style={{ width: `${(owned / total) * 100}%` }} /></div>
            <span className="num muted" style={{ width: 70, textAlign: 'right' }}>{owned}/{total}</span>
          </div>
        ))}
        <div className="hint">LR 아르케온은 소환되지 않습니다. UR 중복 4장의 태초 전용 합성으로만 기록할 수 있습니다.</div>
      </div>

      <div className="panel scroll">
        <div className="rowflex" style={{ justifyContent: 'space-between' }}>
          <div className="panel-title">카드 목록 <span className="sub">{list.length}종 표시</span></div>
        </div>
        <div className="card-grid">
          {list.map((c) => {
            const stack = state.cards[String(c.id)];
            const locked = !stack || stack.count === 0;
            return (
              <CardTile
                key={c.id}
                ch={c}
                count={stack?.count}
                stars={stack?.stars}
                locked={locked}
                onClick={() => go('detail', c.id)}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}
