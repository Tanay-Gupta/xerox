'use client';

import { memo } from 'react';
import { safeColor, safeImageSrc, safeRotation } from '@/lib/presets';

/** The paper itself. Prints from the studio are images; older entries can be text only. */
export function PrintPaper({ item, eager = false }) {
  const thermal = safeImageSrc(item.thermalDataUrl);
  if (thermal) {
    return <img className="paper-img" src={thermal} alt="" loading={eager ? 'eager' : 'lazy'} decoding="async" draggable="false" />;
  }

  if (item.type === 'poem') {
    return (
      <span className="paper-text is-poem">
        <strong>{item.title}</strong>
        <small>{item.ornament || '=^._.^='}</small>
        <span>{item.body}</span>
      </span>
    );
  }

  if (item.type === 'template') {
    return (
      <span className="paper-text is-template">
        <strong>{item.title}</strong>
        <span>{item.body}</span>
        {item.signoff ? <small>{item.signoff}</small> : null}
      </span>
    );
  }

  return (
    <span className="paper-text is-quote">
      <span>{item.body || item.caption || item.title}</span>
      {item.author ? <small>{item.author}</small> : null}
    </span>
  );
}

export function describePrint(item) {
  return item.title || item.caption || 'Untitled print';
}

function WallCard({ item, onSelect, eager = false, index = 0 }) {
  return (
    <button
      type="button"
      className="wall-item"
      aria-label={`${describePrint(item)}, from ${item.nickname || 'someone'}${item.country ? `, ${item.country}` : ''}`}
      style={{ '--rot': `${safeRotation(item.rotation)}deg`, '--tape': safeColor(item.tapeColor), '--d': `${(index % 6) * 70}ms` }}
      onClick={(e) => onSelect(item, e.currentTarget)}
    >
      <i className="tape" aria-hidden="true" />
      <PrintPaper item={item} eager={eager} />
      <span className="wall-meta">
        <b>{item.nickname || 'Someone'}</b>
        <span>{[item.country, item.createdAt].filter(Boolean).join(', ')}</span>
      </span>
    </button>
  );
}

export default memo(WallCard);
