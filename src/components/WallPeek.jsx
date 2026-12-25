'use client';

import Link from 'next/link';
import { useCallback, useMemo, useRef } from 'react';
import Reveal from '@/components/Reveal';
import WallCard from '@/components/WallCard';
import WallDetailModal from '@/components/WallDetailModal';
import { WallError, WallSkeleton } from '@/components/WallNotice';
import { useOpenPrint, useWall } from '@/lib/use-wall';

const SHOWN = 7;
const DRAG_START_PX = 6;

/** Latest prints in one overlapping row. With a mouse you can drag them around. */
export default function WallPeek({ initialEntries = [], initialTotal = 0 }) {
  const { entries, loading, error, load } = useWall(initialEntries, initialTotal);
  const latest = useMemo(() => entries.slice(0, SHOWN), [entries]);
  const { open, select, close, step } = useOpenPrint(latest);
  const dragged = useRef(false);
  const topZ = useRef(10);

  const onPointerDown = useCallback((e) => {
    dragged.current = false;
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    const el = e.currentTarget;
    const startX = e.clientX - Number(el.dataset.x || 0);
    const startY = e.clientY - Number(el.dataset.y || 0);
    const downX = e.clientX;
    const downY = e.clientY;

    const move = (ev) => {
      if (!dragged.current) {
        if (Math.hypot(ev.clientX - downX, ev.clientY - downY) < DRAG_START_PX) return;
        dragged.current = true;
        topZ.current += 1;
        el.style.zIndex = topZ.current;
        el.classList.add('is-held');
      }
      el.dataset.x = ev.clientX - startX;
      el.dataset.y = ev.clientY - startY;
      el.style.translate = `${el.dataset.x}px ${el.dataset.y}px`;
    };
    const up = () => {
      el.classList.remove('is-held');
      // The click that follows a drag has to be ignored, the next one doesn't
      setTimeout(() => { dragged.current = false; });
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
  }, []);

  const onSelect = useCallback(
    (item, el) => {
      if (!dragged.current) select(item, el);
    },
    [select]
  );

  if (loading && !entries.length) return <WallSkeleton count={5} />;
  if (error && !entries.length) return <div className="container"><WallError message={error} onRetry={() => load(true)} /></div>;
  if (!latest.length) {
    return (
      <div className="container">
        <div className="wall-note">
          <h3>Nothing up yet</h3>
          <p>The whole wall is free. Want to go first?</p>
          <Link href="/studio" className="btn btn-primary">Make the first print</Link>
        </div>
      </div>
    );
  }

  return (
    <>
      <Reveal className="peek-row" amount={0.15}>
        {latest.map((item, i) => (
          <div className="peek-cell" key={item.id} onPointerDown={onPointerDown}>
            <WallCard item={item} index={i} onSelect={onSelect} />
          </div>
        ))}
      </Reveal>
      <WallDetailModal item={open?.item} origin={open?.origin} onClose={close} onStep={step} />
    </>
  );
}
