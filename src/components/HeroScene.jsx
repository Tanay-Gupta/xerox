'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Art from '@/components/Art';
import HeroStatus from '@/components/HeroStatus';
import { ICONS } from '@/lib/art';
import { SQUEEZED, pageZoom } from '@/lib/screen';
import { DRAFT_KEY } from '@/lib/site';

const PHONE = `(max-width: 860px) and (orientation: portrait), ${SQUEEZED}`;
const MAX_CHARS = 60;
const PURRS = ['prrr', 'mrow?', 'prrrrrr', 'hehe', 'again!'];

const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

/** Little printers feed paper line by line: move, tiny pause, move. */
function feedKeyframes(lines) {
  const frames = [];
  for (let i = 0; i < lines; i += 1) {
    frames.push({ transform: `translateY(${100 - (i / lines) * 100}%)`, offset: i / lines });
    frames.push({ transform: `translateY(${100 - ((i + 1) / lines) * 100}%)`, offset: (i + 0.62) / lines });
  }
  frames.push({ transform: 'translateY(0)', offset: 1 });
  return frames;
}

function Slip({ text }) {
  return (
    <>
      <span className="slip-text">{text}</span>
      <span className="slip-foot" aria-hidden="true">Pawprint Club</span>
    </>
  );
}

/** A print that just got torn off: flies from the printer to its spot and gets taped. */
function TapedSlip({ print }) {
  const ref = useRef(null);
  useIsoLayoutEffect(() => {
    const el = ref.current;
    if (!print.from || calm()) return;
    const to = el.getBoundingClientRect();
    const zoom = pageZoom();
    const dx = (print.from.left + print.from.width / 2 - (to.left + to.width / 2)) / zoom;
    const dy = (print.from.top + print.from.height / 2 - (to.top + to.height / 2)) / zoom;
    el.animate(
      [
        { transform: `perspective(900px) translate(${dx}px, ${dy}px) rotate(0deg)`, easing: 'cubic-bezier(.4,0,.3,1)' },
        { transform: `perspective(900px) translate(${dx * 0.45}px, ${dy * 0.5 - 40}px) rotateX(-26deg) rotateY(${dx > 0 ? 16 : -16}deg) rotate(${dx > 0 ? 7 : -7}deg) scale(1.12)`, offset: 0.5, easing: 'cubic-bezier(.35,0,.2,1)' },
        { transform: `perspective(900px) ${getComputedStyle(el).transform}` }
      ],
      { duration: 820 }
    );
  }, [print]);
  return (
    <div ref={ref} className={`slip taped spot-${print.spot}${print.from ? ' is-new' : ''}`}>
      <i className="tape" />
      <Slip text={print.text} />
    </div>
  );
}

/**
 * The room at the top of the home page. The room is one photo; the eyes, the paper and the
 * prints are separate layers placed over it in percentages, so they line up at every size.
 */
export default function HeroScene() {
  const router = useRouter();
  const [inPrinter, setInPrinter] = useState(null);
  const [onWall, setOnWall] = useState([
    { id: 'a', spot: 0, text: 'call your grandma' },
    { id: 'b', spot: 1, text: 'pigeons have errands too' }
  ]);
  const [busy, setBusy] = useState(false);
  const [typed, setTyped] = useState('');
  const [lastTyped, setLastTyped] = useState('');
  const [purrs, setPurrs] = useState(0);
  const [purring, setPurring] = useState(false);
  const [live, setLive] = useState(true);

  const roomRef = useRef(null);
  const slipRef = useRef(null);
  const shadowRef = useRef(null);
  const current = useRef(null); // the slip sitting in the printer
  const nextId = useRef(1);
  const hung = useRef(0);

  const print = useCallback((text) => {
    const old = current.current;
    if (old && slipRef.current) {
      // Which places on the wall are free depends on the screen, so home.css decides
      const spots = getComputedStyle(roomRef.current).getPropertyValue('--spots').trim().split(' ').map(Number);
      const from = slipRef.current.getBoundingClientRect();
      const spot = spots[hung.current % spots.length];
      hung.current += 1;
      setOnWall((wall) => [...wall.filter((p) => p.spot !== spot), { ...old, spot, from }]);
    }
    current.current = { id: `p${nextId.current}`, text };
    nextId.current += 1;
    setBusy(true);
    setInPrinter(current.current);
  }, []);

  // Say hello once, after the page has settled
  useEffect(() => {
    const t = setTimeout(() => {
      if (!current.current) print('hi! type something and I’ll print it');
    }, 1100);
    return () => clearTimeout(t);
  }, [print]);

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setLive(e.isIntersecting));
    io.observe(roomRef.current);
    return () => io.disconnect();
  }, []);

  useIsoLayoutEffect(() => {
    const el = slipRef.current;
    if (!inPrinter || !el) return undefined;
    if (calm()) {
      setBusy(false);
      return undefined;
    }
    const lines = Math.max(6, Math.min(13, Math.round(el.offsetHeight / 15)));
    const timing = { duration: 1700, delay: 320, fill: 'backwards' };
    const anims = [el, shadowRef.current].map((n) => n.animate(feedKeyframes(lines), timing));
    anims[0].onfinish = () => setBusy(false);
    return () => anims.forEach((a) => a.cancel());
  }, [inPrinter]);

  useEffect(() => {
    if (!purring) return undefined;
    const t = setTimeout(() => setPurring(false), 1500);
    return () => clearTimeout(t);
  }, [purring, purrs]);

  function onSubmit(e) {
    e.preventDefault();
    const text = typed.replace(/\s+/g, ' ').trim();
    if (!text || busy) return;
    if (window.matchMedia('(pointer: coarse)').matches) document.activeElement?.blur(); // puts the keyboard away so the cat is visible
    print(text);
    setLastTyped(text);
    setTyped('');
  }

  function sendForReal() {
    try {
      window.sessionStorage.setItem(DRAFT_KEY, lastTyped);
    } catch {
      // Private browsing: the studio just opens with its usual starter text
    }
    router.push('/studio?mode=quote');
  }

  return (
    <section ref={roomRef} className={`room${busy ? ' is-printing' : ''}${purring ? ' is-happy' : ''}${live ? ' is-live' : ''}`}>
      <div className="room-stage">
        <picture>
          <source media={PHONE} srcSet="/scene/room-phone.webp" width="1170" height="2080" />
          <img
            className="room-photo"
            src="/scene/room-1600.webp"
            srcSet="/scene/room-1600.webp 1600w, /scene/room-2560.webp 2560w"
            sizes="max(100vw, 178vh)"
            width="2560"
            height="1440"
            alt="A small white cat shaped printer on a wooden shelf, in front of a sunny wall"
            fetchPriority="high"
          />
        </picture>
        <img className="room-leaves" src="/scene/leaves.webp" alt="" width="900" height="900" decoding="async" />

        {onWall.map((p) => <TapedSlip key={p.id} print={p} />)}

        <div className="feed-shade" aria-hidden="true"><div className="slip" ref={shadowRef}>{inPrinter ? <Slip text={inPrinter.text} /> : null}</div></div>
        <picture>
          <source media={PHONE} srcSet="/scene/phone-cat.webp" width="910" height="460" />
          <img className="room-cat" src="/scene/desk-cat.webp" width="750" height="610" alt="" />
        </picture>
        <div className="feed">
          {inPrinter ? <div className="slip" ref={slipRef} key={inPrinter.id}><Slip text={inPrinter.text} /></div> : null}
        </div>

        <div className="face" aria-hidden="true">
          <i className="face-skin" />
          <span className="face-gaze" data-look="11"><i className="face-eyes" /></span>
          <i className="face-happy" />
        </div>
        <i className="led" aria-hidden="true" />

        <button
          type="button"
          className="pet"
          aria-label="Pet the cat"
          onClick={() => {
            setPurrs((n) => n + 1);
            setPurring(true);
          }}
        >
          {purring ? <span className="purr" key={purrs}>{PURRS[(purrs - 1) % PURRS.length]}</span> : null}
        </button>
      </div>

      <div className="container room-copy">
        <h1 className="room-title" tabIndex={-1}>
          <span className="line"><span>Put something</span></span>{' '}
          <span className="line"><span>on my wall.</span></span>
        </h1>
        <p className="room-lede">Type a few words and my little cat prints them, right here. Like it? Send it for real and I’ll stick it up at home.</p>

        <form className="say" onSubmit={onSubmit}>
          <label className="sr-only" htmlFor="tryPrinter">Type something for the cat to print here on the page</label>
          <input
            id="tryPrinter"
            value={typed}
            maxLength={MAX_CHARS}
            autoComplete="off"
            enterKeyHint="go"
            placeholder="Say something nice"
            onChange={(e) => setTyped(e.target.value)}
          />
          <button type="submit" className="btn btn-primary" disabled={busy || !typed.trim()}>{busy && lastTyped ? 'Printing' : 'Print it'}</button>
        </form>

        <div className="room-more" aria-live="polite">
          {lastTyped ? (
            <button type="button" className="text-link" onClick={sendForReal}>Send this to my real wall <Art svg={ICONS.arrow} /></button>
          ) : (
            <Link href="/studio" className="text-link">Or send a photo or a doodle <Art svg={ICONS.arrow} /></Link>
          )}
          <HeroStatus />
        </div>
      </div>
    </section>
  );
}
