import type { Character } from '../data/characters';
import { GRADE_META_BY } from '../data/config';
import { GRADE_META } from '../data/config';
import { CardArt } from './CardArt';
import { useStore } from '../store';

export function CardTile({
  ch,
  count,
  stars,
  locked,
  selected,
  onClick,
  size,
}: {
  ch: Character;
  count?: number;
  stars?: number;
  locked?: boolean;
  selected?: boolean;
  onClick?: () => void;
  size?: number;
}) {
  const meta = GRADE_META_BY[ch.grade];
  return (
    <button
      type="button"
      className={`card ${locked ? 'locked' : ''} ${selected ? 'selected' : ''}`}
      style={size ? { width: size } : undefined}
      onClick={onClick}
      aria-label={`${ch.name} ${ch.grade} ${ch.type}`}
    >
      <div className="card-art">
        <CardArt ch={ch} />
      </div>
      <div className="card-shade" />
      <div className="card-badge" style={{ color: meta.color }}>
        {ch.grade} · {meta.label}
      </div>
      {typeof count === 'number' && count > 0 && <div className="card-count">×{count}</div>}
      {typeof stars === 'number' && stars > 0 && <div className="card-stars">{'★'.repeat(stars)}</div>}
      {locked && <div className="card-lock">🔒</div>}
      <div className="card-info">
        <div className="card-name">{ch.name}</div>
        <div className="card-meta">
          <span>{ch.attribute}</span>
          <span>·</span>
          <span className="ellipsis">{ch.role}</span>
          {ch.type === '컬렉션형' && <span className="tag gold" style={{ height: 20, fontSize: 11, padding: '0 6px' }}>수집형</span>}
        </div>
      </div>
    </button>
  );
}

export function GradeTag({ grade }: { grade: import('../data/characters').Grade }) {
  const meta = GRADE_META_BY[grade];
  return (
    <span className="tag" style={{ color: meta.color, borderColor: `${meta.color}66` }}>
      {grade} · {meta.label}
    </span>
  );
}

export function ProbabilityTable({ compact }: { compact?: boolean }) {
  const total = GRADE_META.reduce((a, g) => a + g.ratePct, 0);
  return (
    <table className="tbl">
      <thead>
        <tr>
          <th>등급</th>
          <th>수량</th>
          <th>확률</th>
          {!compact && <th>1종당</th>}
        </tr>
      </thead>
      <tbody>
        {GRADE_META.map((g) => (
          <tr key={g.grade} style={{ color: g.grade === 'LR' ? '#c9bfd6' : undefined }}>
            <td>
              <span style={{ color: g.color }}>{g.grade}</span> {g.label}
              {g.grade === 'LR' && <span className="tiny muted"> · 합성 전용</span>}
            </td>
            <td className="num">{g.count}</td>
            <td className="num">{g.ratePct}%</td>
            {!compact && (
              <td className="num muted">
                {g.summonable ? `${(g.ratePct / g.count).toFixed(3)}%` : '소환 불가'}
              </td>
            )}
          </tr>
        ))}
        <tr>
          <td className="gold">합계</td>
          <td className="num gold">50</td>
          <td className="num gold">{total}%</td>
          {!compact && <td />}
        </tr>
      </tbody>
    </table>
  );
}

export function OwnedBadge({ ch }: { ch: Character }) {
  const { state } = useStore();
  const c = state.cards[String(ch.id)]?.count ?? 0;
  if (!c) return <span className="tag">미보유</span>;
  return <span className="tag gold">보유 ×{c}</span>;
}
