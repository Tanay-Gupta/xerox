'use client';

import { useEffect, useRef } from 'react';
import { safeImageSrc } from '@/lib/presets';

/** Port of #wallDetailModal + openWallDetailModal() from the original index.html. */
export default function WallDetailModal({ item, onClose }) {
  const closeRef = useRef(null);

  useEffect(() => {
    if (!item) return undefined;
    const returnFocus = document.activeElement;
    document.body.classList.add('modal-open');
    closeRef.current?.focus({ preventScroll: true });
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.classList.remove('modal-open');
      if (returnFocus && document.contains(returnFocus)) returnFocus.focus({ preventScroll: true });
    };
  }, [item, onClose]);

  const imgUrl = item ? safeImageSrc(item.thermalDataUrl) : '';
  const extra = item ? item.signoff || item.author || '' : '';

  return (
    <div
      className={`modal-backdrop${item ? ' open' : ''}`}
      id="wallDetailModal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="wallDetailTitle"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      {item ? (
        <div className="modal-card">
          <button ref={closeRef} type="button" className="modal-close" id="closeWallDetailModal" aria-label="Close print details" onClick={onClose}>✕</button>
          <span className="nb-badge" id="wallDetailBadge" style={{ background: 'var(--yellow)', marginBottom: '10px' }}>
            {String(item.type || 'print').toUpperCase()} · {item.id}
          </span>
          <h2 id="wallDetailTitle" style={{ fontSize: '1.4rem', marginBottom: '14px' }}>{item.title || item.caption || 'Wall Print'}</h2>
          <div id="wallDetailBody" style={{ marginBottom: '16px' }}>
            {imgUrl ? (
              <div style={{ display: 'flex', justifyContent: 'center' }}>
                <img
                  src={imgUrl}
                  alt={'Thermal print: ' + (item.title || 'wall print')}
                  style={{ maxWidth: '280px', width: '100%', maxHeight: '60vh', objectFit: 'contain', border: '2px solid #151515', boxShadow: '4px 4px 0 #151515' }}
                />
              </div>
            ) : item.body ? (
              <div style={{ background: '#FFFFFF', border: '2px solid #151515', padding: '18px', whiteSpace: 'pre-line', fontFamily: 'var(--font-mono)', fontSize: '0.92rem', overflowWrap: 'anywhere' }}>
                {item.body}
                {extra ? <div style={{ textAlign: 'right', fontWeight: 700, marginTop: '10px' }}>{extra}</div> : null}
              </div>
            ) : (
              <div style={{ background: '#FFFFFF', border: '2px solid #151515', padding: '18px', textAlign: 'center' }} className="hand-note">{item.title}</div>
            )}
          </div>
          <div className="mono" id="wallDetailMeta" style={{ background: 'var(--white)', border: 'var(--border)', borderRadius: '10px', padding: '12px', fontSize: '0.78rem' }}>
            <div><strong>Sent by:</strong> {item.nickname} ({item.country})</div>
            <div><strong>Pinned:</strong> {item.createdAt}</div>
            <div><strong>Job ID:</strong> {item.id} · Thermal {Number(item.paperWidthPx) >= 576 ? '80mm' : '58mm'} · 2-bit 4-shade B&amp;W</div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
