'use client';

import { useEffect } from 'react';

/**
 * Makes every cat on the page look at the cursor.
 *
 * One listener for the whole site, at most one update per frame, and only `transform`
 * is touched. Skipped on touch screens and for people who prefer reduced motion.
 * `data-look` is how far the eyes can move, in pixels per 500px of cat.
 */
export default function LookAround() {
  useEffect(() => {
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!fine.matches || calm.matches) return undefined;

    let frame = 0;
    let x = 0;
    let y = 0;

    const update = () => {
      frame = 0;
      const eyes = Array.from(document.querySelectorAll('[data-look]'), (el) => ({ el, box: el.parentElement.getBoundingClientRect() }));
      eyes.forEach(({ el, box }) => {
        if (!box.width || box.bottom < 0 || box.top > window.innerHeight) return;
        const dx = x - (box.left + box.width / 2);
        const dy = y - (box.top + box.height / 2);
        const dist = Math.hypot(dx, dy) || 1;
        const reach = Number(el.dataset.look) * (box.width / 500) * Math.min(1, dist / 260);
        el.style.transform = `translate(${((dx / dist) * reach).toFixed(1)}px, ${((dy / dist) * reach * 0.75).toFixed(1)}px)`;
      });
    };
    const onMove = (e) => {
      x = e.clientX;
      y = e.clientY;
      if (!frame) frame = requestAnimationFrame(update);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      cancelAnimationFrame(frame);
    };
  }, []);

  return null;
}
