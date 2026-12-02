'use client';

import { safeColor, safeImageSrc, safeRotation } from '@/lib/presets';

/** Port of buildWallCardHtml() from the original index.html. */
export default function WallCard({ item, onSelect }) {
  const rot = safeRotation(item.rotation);
  const label = `Open print: ${item.title || item.caption || 'Wall print'}, by ${item.nickname || 'Anonymous'} from ${item.country || 'somewhere'}`;
  const tape = <div className="washi-tape" aria-hidden="true" style={{ background: safeColor(item.tapeColor) }}></div>;
  const meta = (
    <div className="wall-meta">
      <span>{item.nickname} · {item.country}</span>
      <span>{item.createdAt}</span>
    </div>
  );
  const common = {
    type: 'button',
    'data-wall-id': item.id,
    'aria-label': label,
    style: { transform: `rotate(${rot}deg)` },
    onClick: () => onSelect && onSelect(item)
  };

  const thermal = safeImageSrc(item.thermalDataUrl);
  if (thermal) {
    return (
      <button className="wall-item wall-polaroid" {...common}>
        {tape}
        <img src={thermal} alt="" loading="lazy" decoding="async" style={{ width: '100%', border: '1.5px solid #151515', display: 'block' }} />
        <div className="wall-polaroid-caption">{item.caption || item.title}</div>
        {meta}
      </button>
    );
  }

  if (item.type === 'poem') {
    return (
      <button className="wall-item wall-receipt" {...common}>
        {tape}
        <div style={{ textAlign: 'center', fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.05rem', marginBottom: '4px' }}>{item.title}</div>
        <div style={{ textAlign: 'center', fontSize: '0.78rem', marginBottom: '10px' }}>{item.ornament || '=^._.^='}</div>
        <div style={{ fontFamily: 'Georgia, serif', fontSize: '0.95rem', whiteSpace: 'pre-line', textAlign: 'center', lineHeight: 1.5 }}>{item.body}</div>
        {meta}
      </button>
    );
  }

  if (item.type === 'template') {
    return (
      <button className="wall-item wall-receipt" {...common}>
        {tape}
        <div style={{ background: '#151515', color: '#FFFFFF', padding: '6px 8px', textAlign: 'center', fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '0.86rem', marginBottom: '10px' }}>{item.title}</div>
        <div style={{ fontSize: '0.84rem', lineHeight: 1.5, marginBottom: '8px' }}>{item.body}</div>
        <div style={{ textAlign: 'right', fontSize: '0.74rem', fontWeight: 700 }}>{item.signoff || ''}</div>
        {meta}
      </button>
    );
  }

  return (
    <button className="wall-item wall-receipt" {...common}>
      {tape}
      <div style={{ textAlign: 'center', fontSize: '0.72rem', marginBottom: '8px' }}>*** STUDIO NOTE ***</div>
      <div style={{ fontSize: '0.9rem', lineHeight: 1.5, textAlign: 'center', marginBottom: '8px' }}>&quot;{item.body || item.caption || item.title}&quot;</div>
      <div style={{ textAlign: 'center', fontSize: '0.78rem', fontWeight: 700 }}>{item.author || ''}</div>
      {meta}
    </button>
  );
}
