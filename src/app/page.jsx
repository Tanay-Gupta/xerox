import Link from 'next/link';
import Art from '@/components/Art';
import HeroScene from '@/components/HeroScene';
import HeroStatus from '@/components/HeroStatus';
import Journey from '@/components/Journey';
import Reveal from '@/components/Reveal';
import WallPeek from '@/components/WallPeek';
import { ICONS } from '@/lib/art';
import { fetchWallServer } from '@/lib/server-api';

export const revalidate = 60;

const STARTERS = [
  { href: '/studio?mode=photo', label: 'A photo', img: 'photo', w: 480, h: 584, alt: 'Thermal print of a bicycle against a brick wall, captioned “left her here in 2019”' },
  { href: '/studio?mode=quote', label: 'A few words', img: 'words', w: 480, h: 375, alt: 'Thermal print that says “call your grandma. she has gossip.”' },
  { href: '/studio?mode=doodle', label: 'A doodle', img: 'doodle', w: 480, h: 571, alt: 'Thermal print of a hand-drawn, very long cat' },
  { href: '/studio?mode=poem', label: 'A tiny poem', img: 'poem', w: 480, h: 413, alt: 'Thermal print of a short poem called Kitchen Light' },
  { href: '/studio?mode=template&surprise=1', label: 'Surprise me', img: 'society', w: 480, h: 425, alt: 'Thermal print of a Cat Appreciation Society membership card' }
];

export default async function HomePage() {
  const wallData = await fetchWallServer(60);

  return (
    <>
      <section className="hero">
        <div className="hero-inner">
          <div className="hero-copy">
            <h1 className="hero-title" tabIndex={-1}>
              <span className="line"><span>The internet</span></span>{' '}
              <span className="line"><span>is big.</span></span>{' '}
              <span className="line"><span>My wall isn’t.</span></span>
            </h1>
            <p>
              Send me a photo, a doodle or a few words. A tiny cat printer on my desk prints it, and I tape it up on my
              wall at home.
            </p>
            <div className="hero-ctas">
              <Link href="/studio" className="btn btn-coral btn-lg">Make a print <Art svg={ICONS.arrow} /></Link>
              <Link href="/wall" className="btn btn-lg">See the wall</Link>
            </div>
            <HeroStatus />
          </div>
          <HeroScene />
        </div>
      </section>

      <section className="how" aria-labelledby="howTitle">
        <div className="container">
          <h2 className="title" id="howTitle">How it gets to my wall</h2>
          <Journey />
        </div>
      </section>

      <Reveal as="section" className="line-section" aria-labelledby="lineTitle">
        <div className="clouds" aria-hidden="true"><i /><i /><i /></div>
        <div className="container">
          <h2 className="title" id="lineTitle">What do you want to send?</h2>
          <p className="lede">Pick one to start with. You can change everything later.</p>
        </div>
        <div className="washing">
          <svg className="washing-line" viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 0Q50 18 100 0" fill="none" stroke="#151515" strokeWidth="3" vectorEffect="non-scaling-stroke" />
          </svg>
          <ul>
            {STARTERS.map((s, i) => (
              <li key={s.img} style={{ '--i': i }}>
                <Link href={s.href} className="hung">
                  <i className="peg" aria-hidden="true" />
                  <img src={`/prints/${s.img}.png`} width={s.w} height={s.h} alt={s.alt} loading="lazy" decoding="async" />
                  <span>{s.label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </Reveal>

      <section className="peek" aria-labelledby="peekTitle">
        <div className="container peek-head">
          <div>
            <h2 className="title" id="peekTitle">On the wall right now</h2>
            <p className="lede">The latest ones in. Tap a print to see it up close.</p>
          </div>
          <Link href="/wall" className="btn">See all of them <Art svg={ICONS.arrow} /></Link>
        </div>
        <WallPeek initialEntries={wallData.entries} initialTotal={wallData.total} />
      </section>

      <Reveal as="section" className="why" aria-labelledby="whyTitle">
        <div className="container">
          <h2 className="why-title" id="whyTitle">
            Why? I had a cute printer, an old tablet and an empty wall. That’s pretty much it.
          </h2>
          <Link href="/about" className="btn btn-lg">Read the whole story</Link>
        </div>
      </Reveal>
    </>
  );
}
