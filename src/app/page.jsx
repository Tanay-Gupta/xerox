import Link from 'next/link';
import Art from '@/components/Art';
import Film from '@/components/Film';
import HeroScene from '@/components/HeroScene';
import Reveal from '@/components/Reveal';
import WallPeek from '@/components/WallPeek';
import { ICONS } from '@/lib/art';
import { fetchWallServer } from '@/lib/server-api';

export const revalidate = 60;

const STARTERS = [
  { href: '/studio?mode=photo', label: 'A photo', img: 'photo', w: 480, h: 584, alt: 'A printed photo of a bicycle against a brick wall, captioned “left her here in 2019”' },
  { href: '/studio?mode=quote', label: 'A few words', img: 'words', w: 480, h: 375, alt: 'A print that says “call your grandma. she has gossip.”' },
  { href: '/studio?mode=doodle', label: 'A doodle', img: 'doodle', w: 480, h: 571, alt: 'A printed drawing of a very long cat' },
  { href: '/studio?mode=poem', label: 'A tiny poem', img: 'poem', w: 480, h: 413, alt: 'A printed poem called Kitchen Light' },
  { href: '/studio?mode=template&surprise=1', label: 'Surprise me', img: 'society', w: 480, h: 425, alt: 'A printed Cat Appreciation Society card' }
];

export default async function HomePage() {
  const wallData = await fetchWallServer(60);

  return (
    <>
      <HeroScene />

      <section className="how container" aria-labelledby="howTitle">
        <Film>
          <h2 className="title film-title" id="howTitle">From your phone to my wall.</h2>
        </Film>
      </section>

      <Reveal as="section" className="pick" aria-labelledby="pickTitle" amount={0.15}>
        <div className="container"><h2 className="title rise" id="pickTitle">What will you send?</h2></div>
        <ul className="pick-row">
          {STARTERS.map((s, i) => (
            <li key={s.img} className="rise" style={{ '--i': i + 1 }}>
              <Link href={s.href} className="pick-card">
                <span className={`pick-print pick-${s.img}`}>
                  <img src={`/prints/${s.img}.webp`} width={s.w} height={s.h} alt={s.alt} loading="lazy" decoding="async" />
                  {s.img === 'photo' ? <img className="pick-colour" src="/samples/brick-bike.jpg" width="600" height="600" alt="" loading="lazy" decoding="async" /> : null}
                </span>
                <span className="pick-label">{s.label}<Art svg={ICONS.arrow} /></span>
              </Link>
            </li>
          ))}
        </ul>
      </Reveal>

      <section className="peek" aria-labelledby="peekTitle">
        <div className="container peek-head">
          <div>
            <h2 className="title" id="peekTitle">On the wall right now</h2>
            <p className="lede">Real notes from real people. Tap one to take a closer look.</p>
          </div>
          <Link href="/wall" className="btn btn-primary">See all of them</Link>
        </div>
        <WallPeek initialEntries={wallData.entries} initialTotal={wallData.total} />
      </section>
    </>
  );
}
