'use client';

import { useCallback, useEffect, useLayoutEffect, useRef } from 'react';
import Art from '@/components/Art';
import { PrintPaper, describePrint } from '@/components/WallCard';
import { ICONS } from '@/lib/art';
import { tapeFor } from '@/lib/presets';
import { pageZoom } from '@/lib/screen';

const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

/**
 * Close-up of one print. A native <dialog> gives us the focus trap, Escape and the inert
 * page behind it. The print lifts off the wall from wherever `origin` was.
 */
export default function WallDetailModal({ item, origin, onClose, onStep }) {
  const dialogRef = useRef(null);
  const printRef = useRef(null);
  const closing = useRef(false);

  useIsoLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!item || dialog.open) return;
    closing.current = false;
    dialog.showModal();
    document.body.classList.add('modal-open');
    if (calm() || !origin) return;
    const from = origin.getBoundingClientRect();
    const to = printRef.current.getBoundingClientRect();
    if (!to.width) return;
    const zoom = pageZoom();
    const dx = (from.left + from.width / 2 - (to.left + to.width / 2)) / zoom;
    const dy = (from.top + from.height / 2 - (to.top + to.height / 2)) / zoom;
    printRef.current.animate(
      [
        { transform: `translate(${dx}px, ${dy}px) scale(${(from.width / to.width).toFixed(3)}) rotate(${getComputedStyle(origin).getPropertyValue('--rot') || '0deg'})` },
        { transform: 'none' }
      ],
      { duration: 620, easing: 'cubic-bezier(.2, .9, .2, 1)' }
    );
  }, [item, origin]);

  // Safety net for leaving the page with the dialog open
  useEffect(() => () => document.body.classList.remove('modal-open'), []);

  const close = useCallback(() => {
    const dialog = dialogRef.current;
    if (!dialog.open || closing.current) return;
    closing.current = true;
    const finish = () => {
      dialog.close();
      document.body.classList.remove('modal-open');
      onClose();
    };
    if (calm()) finish();
    else dialog.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: 'forwards' }).finished.then((a) => { finish(); a.cancel(); }, finish);
  }, [onClose]);

  return (
    <dialog
      ref={dialogRef}
      className="print-dialog"
      aria-labelledby="wallDetailTitle"
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
      onKeyDown={(e) => {
        if (!onStep) return;
        if (e.key === 'ArrowRight') onStep(1);
        if (e.key === 'ArrowLeft') onStep(-1);
      }}
    >
      {item ? (
        <div className="print-dialog-inner">
          <div className="print-big" ref={printRef} style={{ '--tape': tapeFor(item) }}>
            <i className="tape" aria-hidden="true" />
            <PrintPaper key={item.id} item={item} eager />
          </div>
          <div className="print-info">
            <h2 id="wallDetailTitle">{describePrint(item)}</h2>
            <p>
              From <b>{item.nickname || 'someone'}</b>
              {item.country ? <>, {item.country}</> : null}
              {item.createdAt ? <span>{item.createdAt}</span> : null}
            </p>
            {onStep ? (
              <div className="print-steps">
                <button type="button" className="btn btn-icon flip" aria-label="Previous print" onClick={() => onStep(-1)}><Art svg={ICONS.arrow} /></button>
                <button type="button" className="btn btn-icon" aria-label="Next print" onClick={() => onStep(1)}><Art svg={ICONS.arrow} /></button>
              </div>
            ) : null}
          </div>
          <button type="button" className="btn btn-icon print-close" aria-label="Close" onClick={close}><Art svg={ICONS.close} /></button>
        </div>
      ) : null}
    </dialog>
  );
}
