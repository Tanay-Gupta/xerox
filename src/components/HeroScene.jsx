'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import Art from '@/components/Art';
import { ICONS, calicoSvg, catPrinterSvg } from '@/lib/art';
import { DRAFT_KEY } from '@/lib/site';

const WALL_SPOTS = 3;
const MAX_CHARS = 60;
const FEED_MS = 1500;
const PURRS = ['prrr', 'mrow?', 'prrrrrr', 'ok, one more', '…zzz'];

const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

/** Paper leaves a thermal printer line by line: move, tiny pause, move. */
function feedKeyframes(lines) {
  const frames = [];
  for (let i = 0; i < lines; i += 1) {
    const from = 100 - (i / lines) * 100;
    const to = 100 - ((i + 1) / lines) * 100;
    frames.push({ transform: `translateY(${from}%)`, offset: i / lines });
    frames.push({ transform: `translateY(${to}%)`, offset: (i + 0.65) / lines });
  }
  frames.push({ transform: 'translateY(0)', offset: 1 });
  return frames;
}

function Slip({ text }) {
  return (
    <>
      <span className="slip-text">{text}</span>
      <span className="slip-foot" aria-hidden="true">pawprint club</span>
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
    const dx = print.from.left + print.from.width / 2 - (to.left + to.width / 2);
    const dy = print.from.top + print.from.height / 2 - (to.top + to.height / 2);
    el.animate(
      [
        { transform: `translate(${dx}px, ${dy}px) rotate(0deg) scale(1.1)`, easing: 'cubic-bezier(.3,0,.2,1)' },
        { transform: `translate(${dx * 0.35}px, ${dy * 0.35 - 46}px) rotate(-9deg) scale(1.16)`, offset: 0.55, easing: 'cubic-bezier(.4,0,1,1)' },
        { transform: getComputedStyle(el).transform }
      ],
      { duration: 620 }
    );
  }, [print]);
  return (
    <div ref={ref} className={`slip taped spot-${print.spot}${print.from ? ' is-new' : ''}`}>
      <i className="tape" />
      <Slip text={print.text} />
    </div>
  );
}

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

  const slipRef = useRef(null);
  const current = useRef(null); // the slip sitting in the printer
  const nextId = useRef(1);
  const nextSpot = useRef(2);

  const print = useCallback((text) => {
    const old = current.current;
    if (old && slipRef.current) {
      const from = slipRef.current.getBoundingClientRect();
      const spot = nextSpot.current;
      nextSpot.current = (spot + 1) % WALL_SPOTS;
      setOnWall((wall) => [...wall.filter((p) => p.spot !== spot), { ...old, spot, from }]);
    }
    current.current = { id: `p${nextId.current}`, text };
    nextId.current += 1;
    setBusy(true);
    setInPrinter(current.current);
  }, []);

  // Say hello once, after the page has settled
  useEffect(() => {
    const t = setTimeout(() => print('hi! type something and I’ll print it'), 900);
    return () => clearTimeout(t);
  }, [print]);

  useIsoLayoutEffect(() => {
    const el = slipRef.current;
    if (!inPrinter || !el) return undefined;
    if (calm()) {
      setBusy(false);
      return undefined;
    }
    const lines = Math.max(5, Math.min(12, Math.round(el.offsetHeight / 17)));
    const anim = el.animate(feedKeyframes(lines), { duration: FEED_MS, delay: 260, fill: 'backwards' });
    anim.onfinish = () => setBusy(false);
    return () => anim.cancel();
  }, [inPrinter]);

  function onSubmit(e) {
    e.preventDefault();
    const text = typed.replace(/\s+/g, ' ').trim();
    if (!text || busy) return;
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

  function pet() {
    setPurrs((n) => n + 1);
    setPurring(true);
  }

  useEffect(() => {
    if (!purring) return undefined;
    const t = setTimeout(() => setPurring(false), 1500);
    return () => clearTimeout(t);
  }, [purring, purrs]);

  return (
    <>
      <div className={`scene${busy ? ' is-printing' : ''}`}>
        {onWall.map((p) => <TapedSlip key={p.id} print={p} />)}

        <div className="scene-tablet" aria-hidden="true">
          <div className="tablet-screen">
            <span className="tablet-idle">all quiet</span>
            <span className="tablet-ping">new print!</span>
          </div>
        </div>

        <div className="scene-feed">
          {inPrinter ? (
            <div className="slip" ref={slipRef} key={inPrinter.id}>
              <Slip text={inPrinter.text} />
            </div>
          ) : null}
        </div>
        <Art svg={catPrinterSvg('hero')} className="scene-printer" />

        <button type="button" className={`scene-calico${purring ? ' is-happy' : ''}`} onClick={pet} aria-label="Pet the cat">
          <Art svg={calicoSvg('hero')} />
          {purring ? <span className="purr" key={purrs}>{PURRS[(purrs - 1) % PURRS.length]}</span> : null}
        </button>
      </div>

      <div className="desk">
        <form className="desk-form" onSubmit={onSubmit}>
          <label className="sr-only" htmlFor="tryPrinter">Type something and the cat prints it here on the page</label>
          <input
            id="tryPrinter"
            className="input"
            value={typed}
            maxLength={MAX_CHARS}
            autoComplete="off"
            placeholder="Say something to the cat"
            onChange={(e) => setTyped(e.target.value)}
          />
          <button type="submit" className="btn btn-ink" disabled={busy || !typed.trim()}>
            {busy && lastTyped ? 'Printing' : 'Try it'}
          </button>
          <p className="desk-note" aria-live="polite">
            {lastTyped ? (
              <button type="button" className="text-link" onClick={sendForReal}>
                Send this one to my real wall <Art svg={ICONS.arrow} />
              </button>
            ) : (
              'Just for play. Nothing gets sent yet.'
            )}
          </p>
        </form>
      </div>
    </>
  );
}
