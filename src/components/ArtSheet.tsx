import { CHARACTERS } from '../data/characters';
import { CardArtSVG } from './CardArt';

/** 개발 확인용 50종 아트 시트 (?sheet=1) */
export function ArtSheet() {
  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'auto', padding: 24, background: '#08120f' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(13, 1fr)', gap: 10 }}>
        {CHARACTERS.map((c) => (
          <div key={c.id} style={{ borderRadius: 10, overflow: 'hidden', background: '#0e211c', border: '1px solid rgba(217,185,106,.2)' }}>
            <div style={{ aspectRatio: '3 / 4' }}><CardArtSVG ch={c} /></div>
            <div style={{ fontSize: 11, padding: '4px 6px', color: '#e8dfcc' }}>
              {c.name} <span style={{ color: '#9bada0' }}>{c.grade}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
