'use client';

import { useEffect, useRef } from 'react';

/**
 * Adds `is-in` the first time an element scrolls into view, and `is-live` for as long
 * as it stays there. CSS uses `is-in` for entrances and pauses looping animations when
 * a section isn't `is-live`, so nothing runs off screen.
 */
export default function Reveal({ as: Tag = 'div', className = '', amount = 0.2, children, ...rest }) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const io = new IntersectionObserver(
      ([entry]) => {
        el.classList.toggle('is-live', entry.isIntersecting);
        // Tall sections can never show 20% of themselves on a phone, so filling a third of the screen counts too
        const enough = entry.intersectionRatio >= amount || entry.intersectionRect.height > window.innerHeight * 0.33;
        if (entry.isIntersecting && enough) el.classList.add('is-in');
      },
      { threshold: [0, 0.05, 0.1, amount, 0.4] }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [amount]);

  return (
    <Tag ref={ref} className={`reveal${className ? ' ' + className : ''}`} {...rest}>
      {children}
    </Tag>
  );
}
