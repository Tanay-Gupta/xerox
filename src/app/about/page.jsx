import Link from 'next/link';
import Reveal from '@/components/Reveal';

export const metadata = {
  title: 'About',
  description:
    'The story behind Pawprint Club: a tiny cat thermal printer, a Raspberry Pi, and a wall that strangers on the internet can print onto.',
  alternates: { canonical: '/about' }
};

const JOURNEY = [
  {
    num: '01',
    title: 'You make something',
    body: 'A photo, a poem, a doodle, a weird 2 AM thought. Whatever you like.',
    tag: 'Working',
    tagBg: 'var(--lime)'
  },
  {
    num: '02',
    title: 'It goes up on The Wall',
    body: 'The moment you hit print, it is pinned to the online Wall for everyone to see.',
    tag: 'Working',
    tagBg: 'var(--lime)'
  },
  {
    num: '03',
    title: 'The Pi picks it up',
    body: 'My Raspberry Pi sitting next to the printer grabs the new print and gets it ready.',
    tag: 'In progress',
    tagBg: 'var(--orange)'
  },
  {
    num: '04',
    title: 'The cat prints it',
    body: 'The little printer warms up, the paper rolls out, and it gets taped onto my real wall.',
    tag: 'Coming soon',
    tagBg: 'var(--pink)'
  }
];

export default function AboutPage() {
  return (
    <section id="view-about" className="view-section" aria-label="About Pawprint Club">
      <div className="section-block" style={{ paddingTop: '28px' }}>
        <div className="container">
          {/* Story */}
          <div className="about-card" style={{ marginBottom: '28px' }}>
            <div className="about-story">
              <span className="nb-badge" style={{ background: 'var(--lime)', marginBottom: '14px' }}>The Story</span>
              <h1 className="section-title" style={{ marginBottom: '18px' }} tabIndex={-1}>
                A cat printer, a Raspberry Pi, and a very empty wall.
              </h1>
              <p>
                I had a tiny thermal cat printer lying on my desk. The kind that prints shopping lists and
                little stickers. It was cute, but mostly it just sat there.
              </p>
              <p>
                I also had a Raspberry Pi doing nothing. So one weekend I connected the two, and a slightly
                silly thought popped up: what if anyone on the internet could print something onto my wall?
              </p>
              <p>
                That is Pawprint Club. You send something from this website, it reaches the Pi, the Pi passes
                it to the cat printer, and the printer rolls out a small paper copy that I tape up on my wall.
              </p>
              <p style={{ fontWeight: 700 }}>No big reason. Just because it&apos;s fun.</p>
              <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginTop: '20px' }}>
                <Link href="/studio" className="nb-btn nb-btn-coral">Make a Print →</Link>
                <Link href="/wall" className="nb-btn">Browse The Wall</Link>
              </div>
            </div>

            {/* Animated desk scene: website -> Pi -> cat printer */}
            <div className="about-scene" aria-hidden="true">
              <svg viewBox="0 0 300 260" className="about-scene-svg">
                {/* desk */}
                <rect x="10" y="214" width="280" height="14" rx="7" fill="#FFFFFF" stroke="#151515" strokeWidth="3" />

                {/* laptop / website */}
                <g>
                  <rect x="18" y="138" width="78" height="54" rx="6" fill="#FFFFFF" stroke="#151515" strokeWidth="3" />
                  <rect x="26" y="146" width="62" height="38" rx="3" fill="#FFF9C7" stroke="#151515" strokeWidth="2" />
                  <rect x="33" y="153" width="22" height="22" fill="#C9F04B" stroke="#151515" strokeWidth="1.5" />
                  <line x1="60" y1="158" x2="81" y2="158" stroke="#151515" strokeWidth="2" strokeLinecap="round" />
                  <line x1="60" y1="166" x2="76" y2="166" stroke="#151515" strokeWidth="2" strokeLinecap="round" />
                  <path d="M10 214 L22 192 H92 L104 214 Z" fill="#FFFFFF" stroke="#151515" strokeWidth="3" strokeLinejoin="round" />
                </g>

                {/* wire laptop -> pi -> printer */}
                <path id="aboutWire" d="M98 186 C 120 186, 120 200, 140 200 L 168 200 C 186 200, 190 186, 206 186" fill="none" stroke="#151515" strokeWidth="2.5" strokeDasharray="5 5" className="about-wire" />
                <circle r="5" fill="#FF6B70" stroke="#151515" strokeWidth="2" className="about-packet">
                  <animateMotion dur="3.6s" repeatCount="indefinite" keyPoints="0;1;1" keyTimes="0;0.7;1" calcMode="linear">
                    <mpath href="#aboutWire" />
                  </animateMotion>
                </circle>

                {/* raspberry pi board */}
                <g>
                  <rect x="128" y="190" width="54" height="24" rx="3" fill="#C9F04B" stroke="#151515" strokeWidth="2.5" />
                  <rect x="136" y="196" width="12" height="12" fill="#151515" />
                  <rect x="153" y="196" width="8" height="5" fill="#FFFFFF" stroke="#151515" strokeWidth="1.2" />
                  <rect x="165" y="196" width="10" height="7" fill="#FFFFFF" stroke="#151515" strokeWidth="1.2" />
                  <circle cx="176" cy="208" r="2.4" fill="#FF6B70" className="about-led" />
                  <text x="155" y="236" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="9" fontWeight="700" fill="#151515">PI</text>
                </g>

                {/* cat printer */}
                <g>
                  {/* paper feeding out */}
                  <g className="about-paper">
                    <rect x="222" y="84" width="46" height="74" fill="#FFFFFF" stroke="#151515" strokeWidth="2.5" />
                    <rect x="230" y="92" width="30" height="24" fill="#AAAAAA" stroke="#151515" strokeWidth="1.5" />
                    <rect x="236" y="98" width="18" height="12" fill="#555555" />
                    <line x1="230" y1="124" x2="260" y2="124" stroke="#151515" strokeWidth="2" strokeLinecap="round" />
                    <line x1="230" y1="132" x2="252" y2="132" stroke="#151515" strokeWidth="2" strokeLinecap="round" />
                  </g>
                  <path d="M206 160 L214 140 L224 152 Z" fill="#61A9F5" stroke="#151515" strokeWidth="2.5" strokeLinejoin="round" />
                  <path d="M284 160 L276 140 L266 152 Z" fill="#61A9F5" stroke="#151515" strokeWidth="2.5" strokeLinejoin="round" />
                  <rect x="202" y="150" width="86" height="64" rx="14" fill="#61A9F5" stroke="#151515" strokeWidth="3" />
                  <rect x="216" y="150" width="58" height="8" rx="3" fill="#151515" />
                  <g className="about-eyes">
                    <circle cx="230" cy="180" r="3.6" fill="#151515" />
                    <circle cx="260" cy="180" r="3.6" fill="#151515" />
                  </g>
                  <path d="M240 188 Q245 193 250 188" fill="none" stroke="#151515" strokeWidth="2.5" strokeLinecap="round" />
                  <circle cx="276" cy="202" r="4" fill="#C9F04B" stroke="#151515" strokeWidth="2" />
                </g>
              </svg>
              <p className="hand-note about-scene-note">website → Pi → cat printer</p>
            </div>
          </div>

          {/* Journey of a print */}
          <div className="section-head" style={{ marginBottom: '24px' }}>
            <div>
              <span className="nb-badge" style={{ background: 'var(--blue)' }}>Where your print goes</span>
              <h2 className="section-title" style={{ marginTop: '10px' }}>From your screen to my wall</h2>
              <p className="section-sub">
                Right now every print lands on The Wall straight away. The printing-on-paper part is the bit I am
                still wiring up, so your print will wait in line until the cat is ready.
              </p>
            </div>
          </div>

          <ol className="journey-list">
            {JOURNEY.map((step, idx) => (
              <Reveal as="li" key={step.num} delay={idx * 110} className="journey-step">
                <div className="journey-top">
                  <span className="step-num">{step.num}</span>
                  <span className="nb-badge" style={{ background: step.tagBg }}>{step.tag}</span>
                </div>
                <h3>{step.title}</h3>
                <p>{step.body}</p>
              </Reveal>
            ))}
          </ol>

          <Reveal className="about-note-card" delay={120}>
            <span className="hand-note" style={{ fontSize: '1.5rem' }}>A small honest note</span>
            <p>
              The printer part is still pending. Everything you send is safe on The Wall, and once the Pi and the
              cat printer are talking properly, the queue will start rolling out on real paper, oldest first.
            </p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
