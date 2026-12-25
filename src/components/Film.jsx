'use client';

import { useEffect, useRef, useState } from 'react';
import { pageWidth } from '@/lib/screen';

const FRAMES = 72;
const STEPS = [
  { title: 'You send something', body: 'A photo, a doodle, a poem, or whatever’s on your mind at 2 AM.', from: 0, still: 6 },
  { title: 'My cat prints it', body: 'It’s a tiny printer on a shelf in my room. It wakes up as soon as your note comes in.', from: 0.27, still: 42 },
  { title: 'I stick it on my wall', body: 'It stays up there next to everyone else’s. You can see it on this site too.', from: 0.6, still: 71 }
];
/* Where each step starts in the film, so the picture always matches the words next to it */
const STOPS = [...STEPS.map((s) => s.from), 1];

const pad = (n) => String(n).padStart(3, '0');

/**
 * One continuous shot from phone to wall that plays as you scroll, forwards and backwards.
 *
 * It's a set of small still frames on one canvas. They only download once the section is
 * near, phones get half as many at a smaller size, and only a handful are ever kept
 * decoded. With reduced motion or data saving on, it shows one still per step.
 */
export default function Film({ children }) {
  const [step, setStep] = useState(0);
  const [still, setStill] = useState(false);
  const canvasRef = useRef(null);
  const listRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const list = listRef.current;
    const small = pageWidth() <= 860;
    const plain = window.matchMedia('(prefers-reduced-motion: reduce)').matches || !!navigator.connection?.saveData || !window.createImageBitmap;
    setStill(plain);

    const ctx = canvas.getContext('2d', { alpha: false });
    const every = small ? 2 : 1;
    const count = Math.ceil(FRAMES / every);
    const files = new Array(count);
    const bitmaps = new Map(); // most recently used last
    const decoding = new Set();
    let raf = 0;
    let at = 0;
    let shown = -1;
    let stopped = false;
    const aborter = new AbortController();

    const nearest = (i) => {
      for (let d = 0; d < count; d += 1) {
        if (files[i - d]) return i - d;
        if (files[i + d]) return i + d;
      }
      return -1;
    };

    const paint = (i) => {
      const bmp = bitmaps.get(i);
      if (!bmp || shown === i) return;
      ctx.drawImage(bmp, 0, 0, canvas.width, canvas.height);
      shown = i;
      canvas.classList.add('is-on');
    };

    const show = async (want) => {
      const i = nearest(want);
      if (i < 0) return;
      if (bitmaps.has(i)) {
        paint(i);
        return;
      }
      if (decoding.has(i) || decoding.size > 2) return;
      decoding.add(i);
      try {
        const bmp = await createImageBitmap(files[i]);
        if (stopped) {
          bmp.close();
          return;
        }
        bitmaps.set(i, bmp);
        if (bitmaps.size > 10) {
          const [old] = bitmaps.keys();
          bitmaps.get(old).close();
          bitmaps.delete(old);
        }
      } catch {
        files[i] = undefined; // a broken frame is skipped, its neighbour is shown instead
      } finally {
        decoding.delete(i);
      }
      if (!stopped) tick();
    };

    const target = () => {
      if (!started && !plain && window.scrollY > 40) {
        started = true; // nothing downloads for people who never scroll down
        load();
      }
      // A step begins when it crosses this line. The last one ends just before the picture lets go.
      const line = window.innerHeight * (small ? 0.7 : 0.62);
      const boxes = Array.from(list.children, (li) => li.getBoundingClientRect());
      const n = Math.max(0, boxes.filter((b) => b.top <= line).length - 1);
      setStep(n);
      const end = n < STEPS.length - 1 || small ? line : canvas.parentElement.getBoundingClientRect().bottom;
      const within = (line - boxes[n].top) / (boxes[n].height - (end - line));
      return STOPS[n] + (STOPS[n + 1] - STOPS[n]) * Math.min(1, Math.max(0, within / 0.86)); // hold the last frame for a moment
    };

    function tick() {
      if (!raf && !stopped) raf = requestAnimationFrame(run);
    }
    function run() {
      raf = 0;
      const goal = target() * (count - 1);
      if (plain) return;
      at += (goal - at) * 0.22;
      if (Math.abs(goal - at) < 0.02) at = goal;
      const i = Math.round(at);
      show(i);
      if (at !== goal || shown !== nearest(i)) tick();
    }

    const load = async () => {
      // Every fourth frame first, so scrubbing works early and then gets smoother
      const order = [];
      [0, 2, 1, 3].forEach((s) => { for (let i = s; i < count; i += 4) order.push(i); });
      const worker = async () => {
        while (order.length && !stopped) {
          const i = order.shift();
          try {
            const res = await fetch(`/film/${small ? 's' : 'l'}/${pad(i * every)}.webp`, { signal: aborter.signal });
            if (res.ok) files[i] = await res.blob();
          } catch {
            return;
          }
          tick();
        }
      };
      await Promise.all(Array.from({ length: 5 }, worker));
    };

    let started = false;
    const near = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        window.addEventListener('scroll', tick, { passive: true });
        window.addEventListener('resize', tick);
        tick();
      } else {
        window.removeEventListener('scroll', tick);
        window.removeEventListener('resize', tick);
      }
    }, { rootMargin: '700px 0px' });
    near.observe(list);

    return () => {
      stopped = true;
      aborter.abort();
      near.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', tick);
      window.removeEventListener('resize', tick);
      bitmaps.forEach((b) => b.close());
    };
  }, []);

  return (
    <div className="film">
      {children}
      <div className="film-stage" aria-hidden="true">
        <img src={`/film/l/${pad(still ? STEPS[step].still : 0)}.webp`} alt="" width="860" height="860" loading="lazy" decoding="async" />
        <canvas ref={canvasRef} width="860" height="860" hidden={still} />
        <span className="film-dots">{STEPS.map((s, i) => <i key={s.title} className={i === step ? 'is-on' : ''} />)}</span>
      </div>
      <ol className="film-steps" ref={listRef}>
        {STEPS.map((s, i) => (
          <li key={s.title} className={i === step ? 'is-current' : ''}>
            <div>
              <h3>{s.title}</h3>
              <p>{s.body}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
