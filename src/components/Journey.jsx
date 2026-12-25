'use client';

import { useEffect, useRef, useState } from 'react';
import Art from '@/components/Art';
import { catPrinterSvg } from '@/lib/art';

const STEPS = [
  {
    title: 'You send something',
    body: 'A photo, a doodle, a poem, or whatever’s in your head at 2 AM. No sign up. You see exactly how it’ll look on paper before you send it.'
  },
  {
    title: 'My old tablet picks it up',
    body: 'A spare tablet sits next to the printer, running a small app I made. When your print comes in, the app grabs it.'
  },
  {
    title: 'The cat prints it',
    body: 'There’s no ink in there. The paper reacts to heat, so everything comes out in black, white and two greys.'
  },
  {
    title: 'I tape it to my wall',
    body: 'It goes up next to everyone else’s. You can also find it on the online wall, right after you send it.'
  }
];

/**
 * Four little scenes side by side. The camera slides to the next one as each step
 * reaches the middle of the screen. An IntersectionObserver picks the step and CSS
 * does the moving, so nothing runs while you scroll.
 */
export default function Journey() {
  const [step, setStep] = useState(0);
  const [live, setLive] = useState(false);
  const rootRef = useRef(null);
  const listRef = useRef(null);

  useEffect(() => {
    const items = Array.from(listRef.current.children);
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setStep(items.indexOf(e.target));
        });
      },
      // On phones the scene covers the top half, so a step has to switch on lower down
      { rootMargin: window.innerWidth <= 860 ? '-72% 0px -27% 0px' : '-58% 0px -41% 0px' }
    );
    items.forEach((el) => io.observe(el));
    const liveIo = new IntersectionObserver(([e]) => setLive(e.isIntersecting));
    liveIo.observe(rootRef.current);
    return () => {
      io.disconnect();
      liveIo.disconnect();
    };
  }, []);

  return (
    <div className={`journey${live ? ' is-live' : ''}`} data-step={step} ref={rootRef}>
      <div className="journey-stage" aria-hidden="true">
        <div className="journey-world">
          <div className="js-scene js-send">
            <div className="phone">
              <div className="phone-screen">
                <img src="/samples/brick-bike.jpg" alt="" width="600" height="600" loading="lazy" decoding="async" />
                <span className="phone-caption">left her here in 2019</span>
                <span className="phone-send">Send it</span>
              </div>
            </div>
            <i className="tap" />
          </div>

          <div className="js-scene js-tablet">
            <div className="big-tablet">
              <div className="big-tablet-screen">
                <span className="bt-bar"><b>Prints</b><em>1 new</em></span>
                <img src="/prints/photo.png" alt="" width="480" height="584" loading="lazy" decoding="async" />
                <span className="bt-lines"><u /><u /><u /></span>
              </div>
            </div>
            <i className="tablet-foot" />
          </div>

          <div className="js-scene js-print">
            <div className="js-feed"><img src="/prints/photo.png" alt="" width="480" height="584" loading="lazy" decoding="async" /></div>
            <Art svg={catPrinterSvg('journey')} />
          </div>

          <div className="js-scene js-wall">
            <span className="mini m1"><i className="tape" /><img src="/prints/words.png" alt="" width="480" height="375" loading="lazy" decoding="async" /></span>
            <span className="mini m2"><i className="tape" /><img src="/prints/doodle.png" alt="" width="480" height="571" loading="lazy" decoding="async" /></span>
            <span className="mini m3"><i className="tape" /><img src="/prints/poem.png" alt="" width="480" height="413" loading="lazy" decoding="async" /></span>
            <span className="mini m4"><i className="tape" /><img src="/prints/photo.png" alt="" width="480" height="584" loading="lazy" decoding="async" /></span>
          </div>
        </div>
      </div>

      <ol className="journey-steps" ref={listRef}>
        {STEPS.map((s, i) => (
          <li key={s.title} className={i === step ? 'is-current' : ''}>
            <h3>{s.title}</h3>
            <p>{s.body}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
