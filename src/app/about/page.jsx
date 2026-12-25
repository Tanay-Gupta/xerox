import Link from 'next/link';
import Art from '@/components/Art';
import Reveal from '@/components/Reveal';
import { ICONS } from '@/lib/art';
import { OWNER } from '@/lib/site';

export const metadata = {
  title: 'About',
  description: 'I had a tiny cat printer and an empty wall. Now anyone can send me something and I’ll stick it up.',
  alternates: { canonical: '/about' }
};

const QUESTIONS = [
  {
    q: 'Do you really print it?',
    a: 'Yes, on real paper. The cat prints it by itself as soon as it comes in, and I stick it up when I’m home. If the cat’s asleep, yours waits in line.'
  },
  {
    q: 'Who can see what I send?',
    a: 'Everyone. It goes on the wall here with the name and place you type in. You can leave both empty if you’d like to stay a mystery.'
  },
  {
    q: 'Why is my photo black and white?',
    a: 'That’s all the cat knows how to print. Bright photos with one clear thing in them come out best.'
  },
  {
    q: 'What do you keep?',
    a: 'Your print, plus the name and place if you add them. I also see a few basics, like your language, time zone and screen size. There’s nothing to sign up for.'
  }
];

export default function AboutPage() {
  return (
    <>
      <section className="story container">
        <h1 className="page-title" tabIndex={-1}>I had a cat printer and an empty wall.</h1>
        <div className="story-photo"><img src="/scene/story.webp" width="1800" height="1000" alt="The cat printer on a shelf with a photo of a bicycle coming out of it" fetchPriority="high" /></div>
        <Reveal className="story-text" amount={0.2}>
          <p className="rise">It’s made for shopping lists and little stickers. Very cute. Mostly it just sat there looking at me.</p>
          <p className="rise">Then I had a slightly silly thought. What if anyone on the internet could print something in my room?</p>
          <p className="rise">So I built this. You press send, paper rolls out on my shelf, and I stick it on the wall. That’s the whole idea. It’s just for fun.</p>
          <Link href="/studio" className="btn btn-primary btn-lg rise">Make a print</Link>
        </Reveal>
      </section>

      <section className="faq container" aria-labelledby="faqTitle">
        <h2 className="title" id="faqTitle">Good questions</h2>
        <div className="faq-list">
          {QUESTIONS.map(({ q, a }, i) => (
            <details key={q} name="faq" open={i === 0}>
              <summary>{q}<i aria-hidden="true" /></summary>
              <p>{a}</p>
            </details>
          ))}
          <p className="faq-more">
            Something else, or want a print taken down? Message me on{' '}
            <a href={OWNER.instagram} target="_blank" rel="noopener noreferrer">Instagram</a>.
          </p>
        </div>
      </section>

      <Reveal as="section" className="maker container" aria-labelledby="makerTitle">
        <div className="maker-card">
          <h2 className="title" id="makerTitle">Hi, I’m Tanay. I&nbsp;like building little things like this.</h2>
          <div className="maker-links">
            <a href={OWNER.portfolio} target="_blank" rel="noopener noreferrer" className="btn btn-lg"><Art svg={ICONS.globe} /> tanaygupta.com</a>
            <a href={OWNER.instagram} target="_blank" rel="noopener noreferrer" className="btn btn-lg"><Art svg={ICONS.instagram} /> {OWNER.instagramHandle}</a>
          </div>
        </div>
      </Reveal>
    </>
  );
}
