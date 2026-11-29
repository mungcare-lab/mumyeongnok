import type { Character } from '../data/characters';
import { GRADE_META_BY } from '../data/config';
import { GRADE_META } from '../data/config';
import { CardArt } from './CardArt';
import { useStore } from '../store';

export const ATTRIBUTE_META: Record<string, { color: string; glyph: string }> = {
  불: { color: '#e08573', glyph: '🔥' },
  물: { color: '#7fc4e0', glyph: '💧' },
  자연: { color: '#8fce8a', glyph: '❋' },
  번개: { color: '#b7b3ff', glyph: '⚡' },
  빛: { color: '#f0cf7d', glyph: '✧' },
  어둠: { color: '#a58fc9', glyph: '☾' },
  대지: { color: '#c9a46b', glyph: '⛰' },
  바람: { color: '#b5e3d4', glyph: '≋' },
  공허: { color: '#c9a8e8', glyph: '◈' },
};

/**
 * 카드 표시 규칙(V6.4·#24093)
 * - 미획득: 실제 일러스트를 검은 실루엣으로 + 무채색 배경 + 자물쇠 + 이름/등급
 * - 획득: 풀컬러 일러스트 + 등급 프레임 + 속성 문장 + 보유 수량/각성 (N 등급은 발광 없음)
 */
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
  const attr = ATTRIBUTE_META[ch.attribute] ?? ATTRIBUTE_META['빛'];
  return (
    <button
      type="button"
      className={`card grade-${ch.grade} ${locked ? 'locked' : 'owned'} ${selected ? 'selected' : ''}`}
      style={size ? { width: size } : undefined}
      onClick={onClick}
      aria-label={`${ch.name} ${ch.grade} ${locked ? '미획득' : '보유'} ${ch.type}`}
      data-grade={ch.grade}
      data-locked={locked ? '1' : '0'}
    >
      <div className="card-art" style={{ background: `radial-gradient(120% 80% at 50% 25%, ${locked ? '#1a201d' : `${attr.color}22`}, #0a1713 72%)` }}>
        <CardArt ch={ch} />
        <span className="attr-emblem" aria-hidden>{locked ? '' : attr.glyph}</span>
      </div>
      <div className="card-shade" />
      <div className="card-badge" style={{ color: meta.color, borderColor: `${meta.color}88` }}>
        {ch.grade} · {meta.label}
      </div>
      {locked ? (
        <div className="card-lock">🔒</div>
      ) : (
        <>
          {typeof count === 'number' && count > 0 && <div className="card-count">×{count}</div>}
          {typeof stars === 'number' && stars > 0 && <div className="card-stars">{'★'.repeat(stars)}</div>}
        </>
      )}
      <div className="card-info">
        <div className="card-name">{locked ? '???' : ch.name}</div>
        <div className="card-meta">
          <span style={{ color: attr.color }}>{locked ? '미획득' : ch.attribute}</span>
          {!locked && <><span>·</span><span className="ellipsis">{ch.role}</span></>}
          {!locked && ch.type === '컬렉션형' && <span className="tag gold" style={{ minHeight: 18, fontSize: 10, padding: '0 5px' }}>수집형</span>}
        </div>
        {locked && <div className="card-meta" style={{ color: meta.color }}>{ch.grade} · 획득 시 공개</div>}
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
