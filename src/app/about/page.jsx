import Link from 'next/link';
import Art from '@/components/Art';
import Reveal from '@/components/Reveal';
import { ICONS, catPrinterSvg } from '@/lib/art';
import { OWNER } from '@/lib/site';

export const metadata = {
  title: 'About',
  description:
    'How a tiny cat printer, a spare tablet and an empty wall turned into Pawprint Club, a place where anyone can print something onto my wall.',
  alternates: { canonical: '/about' }
};

const PARTS = [
  ['1', 'Cat printer', 'no ink'],
  ['1', 'Spare tablet', 'runs the app'],
  ['1', 'Flutter app', 'wakes the cat'],
  ['1', 'Website', 'you’re on it'],
  ['1', 'Wall', 'filling up'],
  ['0', 'Raspberry Pi', 'benched, sorry']
];

const QUESTIONS = [
  {
    q: 'Do you really print it?',
    a: 'Yes. The app on the tablet watches for new prints and sends them to the cat by itself. If the printer’s asleep, yours waits in line until it’s back.'
  },
  {
    q: 'Who can see what I send?',
    a: 'Everyone. It goes on the online wall with the nickname and place you type in. Both are optional, so skip them if you’d like to stay a stranger.'
  },
  {
    q: 'Why does my photo come out dotty?',
    a: 'The printer only does black, white and two greys. Photos get turned into tiny dots so they still look like photos. If yours is too dark, try the contrast slider in the editor.'
  },
  {
    q: 'What do you keep?',
    a: 'Your print, the nickname and place if you add them, and basic device info like timezone, language and screen size. There are no accounts and nothing to sign up for.'
  }
];

export default function AboutPage() {
  return (
    <>
      <section className="about-hero">
        <div className="container about-grid">
          <div className="about-story">
            <h1 className="page-title" tabIndex={-1}>I had a cat printer, a spare tablet and an empty wall.</h1>
            <p>
              The printer came first. It’s one of those tiny thermal ones shaped like a cat, made for shopping lists and
              little stickers. Very cute. Mostly it just sat on my desk.
            </p>
            <p>Then I had a slightly silly thought. What if anyone on the internet could print something onto my wall?</p>
            <p>
              The plan was to run it all from a <s>Raspberry Pi</s>. Then I realised I had a spare tablet lying
              around, so I wrote a small Flutter app for that instead. It stays in sync with this website, and when
              someone sends something, it tells the cat to print.
            </p>
            <p>That’s the whole thing. You press send, paper rolls out in my room, and I tape it up.</p>
            <div className="hero-ctas">
              <Link href="/studio" className="btn btn-coral btn-lg">Make a print <Art svg={ICONS.arrow} /></Link>
              <Link href="/wall" className="btn btn-lg">See the wall</Link>
            </div>
          </div>

          <Reveal className="parts" amount={0.1}>
            <div className="parts-window">
              <div className="receipt">
                <p className="receipt-head">Everything it took</p>
                <table>
                  <tbody>
                    {PARTS.map(([n, name, note]) => (
                      <tr key={name} className={n === '0' ? 'is-zero' : undefined}>
                        <td>{n}</td>
                        <th scope="row">{name}</th>
                        <td>{note}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <p className="receipt-total"><span>Good reasons</span><b>0</b></p>
                <p className="receipt-foot">thanks for stopping by</p>
              </div>
            </div>
            <Art svg={catPrinterSvg('about', 212)} className="parts-printer" />
          </Reveal>
        </div>
      </section>

      <section className="faq" aria-labelledby="faqTitle">
        <div className="container faq-grid">
          <div>
            <h2 className="title" id="faqTitle">Things people might ask</h2>
            <p className="lede">
              Something else, or want a print taken down? I’m{' '}
              <a href={OWNER.instagram} target="_blank" rel="noopener noreferrer">{OWNER.instagramHandle}</a> on Instagram.
            </p>
          </div>
          <div className="faq-list">
            {QUESTIONS.map(({ q, a }, i) => (
              <details key={q} name="faq" open={i === 0}>
                <summary>{q}<i aria-hidden="true" /></summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="maker" aria-labelledby="makerTitle">
        <div className="container maker-row">
          <h2 className="title" id="makerTitle">I’m Tanay. I build little things like this after work.</h2>
          <div className="hero-ctas">
            <a href={OWNER.portfolio} target="_blank" rel="noopener noreferrer" className="btn btn-lg">
              <Art svg={ICONS.globe} /> tanaygupta.com
            </a>
            <a href={OWNER.instagram} target="_blank" rel="noopener noreferrer" className="btn btn-lg">
              <Art svg={ICONS.instagram} /> {OWNER.instagramHandle}
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
