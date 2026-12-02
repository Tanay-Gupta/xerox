import Link from 'next/link';
import LaunchCard from '@/components/LaunchCard';
import HeroStatus from '@/components/HeroStatus';
import WallGalleryClient from '@/components/WallGalleryClient';
import { fetchWallServer } from '@/lib/server-api';

export const revalidate = 60;

export default async function HomePage() {
  const wallData = await fetchWallServer(60);

  return (
    <section id="view-home" className="view-section active" aria-label="Homepage">
      {/* Hero */}
      <div className="hero">
        <div className="container">
          <div className="hero-grid">
            <div>
              <span className="nb-badge" style={{ background: 'var(--pink)' }}>Internet Thermal Printing Club</span>
              <h1 className="hero-title" tabIndex={-1}>
                The internet is big.<br />
                <span className="hero-highlight">My wall isn't.</span>
              </h1>
              <p className="hero-copy">
                Send me a photo, a little poem, a weird thought or whatever makes you smile. I'll print it on my tiny cat printer and give it a place on my wall.
              </p>
              <div className="hero-ctas">
                <Link href="/studio" className="nb-btn nb-btn-coral nb-btn-lg">Make a Print →</Link>
                <Link href="/wall" className="nb-btn nb-btn-lg">See the Wall</Link>
              </div>
              <HeroStatus />
            </div>

            {/* Hero Visual Composition */}
            <div className="hero-stage">
              {/* Subtle Memphis Accent */}
              <svg className="memphis-float" style={{ position: 'absolute', top: '4px', left: '0', zIndex: 1 }} width="34" height="34" viewBox="0 0 42 42" aria-hidden="true">
                <path d="M21 2L25.5 16.5L40 21L25.5 25.5L21 40L16.5 25.5L2 21L16.5 16.5Z" fill="#FF6B70" stroke="#151515" strokeWidth="2" strokeLinejoin="round" />
              </svg>

              <div className="hero-stage-card">
                <div className="hero-note-tag hand-note" style={{ background: 'var(--white)', top: '-14px', right: '18px', transform: 'rotate(1.5deg)', boxShadow: '2px 2px 0 var(--black)' }}>58mm thermal paper</div>

                {/* Single Clean Floating Polaroid */}
                <div className="floating-polaroid fp-2">
                  <img src="/samples/sunny-cat.jpg" alt="Monochrome sample print of a tabby cat napping on a windowsill" />
                  <div className="fp-cap">sunday sunbeam</div>
                </div>

                {/* Hand-crafted Cat Mascot + Tiny Thermal Printer SVG */}
                <svg viewBox="0 0 380 270" style={{ width: '100%', height: 'auto', display: 'block' }} role="img" aria-label="Illustration of a cute studio cat sitting beside a tiny cat-eared thermal printer">
                  {/* Desk surface */}
                  <rect x="26" y="216" width="328" height="16" rx="6" fill="#FFFFFF" stroke="#151515" strokeWidth="2.5" />
                  <rect x="30" y="232" width="320" height="6" rx="3" fill="#151515" />

                  {/* Organic Memphis blob behind cat */}
                  <path d="M62 186C34 150 48 80 105 64C162 48 214 82 204 146C194 210 90 222 62 186Z" fill="#FFFDF2" stroke="#151515" strokeWidth="2" strokeDasharray="6 5" />

                  {/* Cat Tail */}
                  <g className="cat-tail">
                    <path d="M74 202C42 198 34 166 52 146C62 135 56 122 46 126" fill="none" stroke="#151515" strokeWidth="11" strokeLinecap="round" />
                    <path d="M74 202C42 198 34 166 52 146C62 135 56 122 46 126" fill="none" stroke="#FFB644" strokeWidth="6.5" strokeLinecap="round" />
                  </g>

                  {/* Cat Body */}
                  <path d="M76 216C74 166 86 126 124 126C162 126 174 166 172 216Z" fill="#FFFFFF" stroke="#151515" strokeWidth="2.5" strokeLinejoin="round" />
                  {/* Orange calico patch on body */}
                  <path d="M138 148C156 154 168 176 168 202C150 202 136 184 138 148Z" fill="#FFB644" stroke="#151515" strokeWidth="2" />
                  {/* Little paws */}
                  <ellipse cx="105" cy="214" rx="13" ry="8" fill="#FFFFFF" stroke="#151515" strokeWidth="2.5" />
                  <ellipse cx="143" cy="214" rx="13" ry="8" fill="#FFFFFF" stroke="#151515" strokeWidth="2.5" />

                  {/* Cat Head */}
                  <path d="M84 114L88 68L114 88H134L160 68L164 114C164 136 148 150 124 150C100 150 84 136 84 114Z" fill="#FFFFFF" stroke="#151515" strokeWidth="2.5" strokeLinejoin="round" />
                  {/* Inner ears */}
                  <polygon points="93,81 95,100 107,93" fill="#EF8CDE" stroke="#151515" strokeWidth="1.8" />
                  <polygon points="155,81 153,100 141,93" fill="#EF8CDE" stroke="#151515" strokeWidth="1.8" />
                  {/* Forehead stripe */}
                  <path d="M118 88V101M124 88V104M130 88V101" stroke="#151515" strokeWidth="2.2" strokeLinecap="round" />
                  {/* Eyes (blinking) */}
                  <g className="cat-eye">
                    <circle cx="108" cy="116" r="4.2" fill="#151515" />
                    <circle cx="140" cy="116" r="4.2" fill="#151515" />
                    <circle cx="106.8" cy="114.6" r="1.3" fill="#FFFFFF" />
                    <circle cx="138.8" cy="114.6" r="1.3" fill="#FFFFFF" />
                  </g>
                  {/* Cute nose & mouth */}
                  <polygon points="121,123 127,123 124,127" fill="#FF6B70" stroke="#151515" strokeWidth="1.5" />
                  <path d="M117 130C120 134 124 132 124 127C124 132 128 134 131 130" fill="none" stroke="#151515" strokeWidth="2" strokeLinecap="round" />
                  {/* Whiskers */}
                  <path d="M72 117L90 120M70 125L90 125M158 120L176 117M158 125L178 125" stroke="#151515" strokeWidth="1.8" strokeLinecap="round" />

                  {/* Tiny Cat-Eared Thermal Printer */}
                  <g transform="translate(212, 118)">
                    {/* Paper coming out the top */}
                    <rect x="26" y="-58" width="66" height="68" fill="#FFFFFF" stroke="#151515" strokeWidth="2.2" />
                    <line x1="36" y1="-44" x2="82" y2="-44" stroke="#151515" strokeWidth="2" />
                    <line x1="36" y1="-34" x2="74" y2="-34" stroke="#151515" strokeWidth="2" />
                    <rect x="36" y="-24" width="46" height="18" fill="#FFF9C7" stroke="#151515" strokeWidth="1.8" />
                    <circle cx="52" cy="-15" r="3" fill="#151515" />
                    <circle cx="66" cy="-15" r="3" fill="#151515" />
                    <path d="M55 -10C58 -7 60 -7 63 -10" stroke="#151515" strokeWidth="1.6" fill="none" />

                    {/* Printer ears */}
                    <path d="M14 14L22 -2L38 14Z" fill="#61A9F5" stroke="#151515" strokeWidth="2.5" strokeLinejoin="round" />
                    <path d="M80 14L96 -2L104 14Z" fill="#61A9F5" stroke="#151515" strokeWidth="2.5" strokeLinejoin="round" />
                    {/* Printer body */}
                    <rect x="6" y="12" width="106" height="86" rx="16" fill="#61A9F5" stroke="#151515" strokeWidth="2.5" />
                    {/* White faceplate */}
                    <rect x="18" y="26" width="82" height="58" rx="10" fill="#FFFFFF" stroke="#151515" strokeWidth="2.2" />
                    {/* Paper slot */}
                    <rect x="24" y="16" width="70" height="6" rx="3" fill="#151515" />
                    {/* Printer LED & face */}
                    <circle cx="34" cy="44" r="5" fill="#C9F04B" stroke="#151515" strokeWidth="2" />
                    <rect x="48" y="39" width="40" height="10" rx="4" fill="#FFFDF2" stroke="#151515" strokeWidth="1.8" />
                    <text x="53" y="47" fontFamily="JetBrains Mono, monospace" fontSize="7.5" fontWeight="700" fill="#151515">PAW-58</text>
                    {/* Tiny smiling button */}
                    <circle cx="84" cy="68" r="8" fill="#FF6B70" stroke="#151515" strokeWidth="2" />
                    <text x="28" y="72" fontFamily="JetBrains Mono, monospace" fontSize="8" fontWeight="700" fill="#151515">HEAT ONLY</text>
                  </g>
                </svg>
                <div className="hero-quote" style={{ marginTop: '8px', padding: '0 112px 0 12px' }}>
                  <span className="hand-note" style={{ fontSize: '1.12rem' }}>"Make something weird. We love weird."</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* How It Works */}
      <div className="section-block" style={{ paddingTop: '24px' }}>
        <div className="container">
          <div className="section-head">
            <div>
              <span className="nb-badge" style={{ background: 'var(--lime)' }}>How It Works</span>
              <h2 className="section-title" style={{ marginTop: '10px' }}>Three tiny steps to my wall</h2>
            </div>
            <p className="section-sub">No accounts, no shopping carts, no shipping fees. Just tiny black-and-white thermal paper magic.</p>
          </div>

          <div className="steps-grid">
            <article className="step-card">
              <div className="step-top">
                <span className="step-num" style={{ background: 'var(--yellow)' }}>01 · CREATE</span>
                <svg width="32" height="32" viewBox="0 0 32 32" fill="none" aria-hidden="true">
                  <rect x="4" y="6" width="24" height="20" rx="3" fill="#FFFFFF" stroke="#151515" strokeWidth="2" />
                  <circle cx="12" cy="14" r="2.5" fill="#FFB644" stroke="#151515" strokeWidth="1.6" />
                  <path d="M6 23L13 17L18 21L22 16L26 23" stroke="#151515" strokeWidth="2" strokeLinejoin="round" />
                </svg>
              </div>
              <div className="step-body">
                <h3>Make something</h3>
                <p>Upload a snapshot, type a tiny poem, scribble a doodle, or pick one of our quirky templates.</p>
              </div>
            </article>

            <article className="step-card">
              <div className="step-top">
                <span className="step-num" style={{ background: 'var(--blue)' }}>02 · SEND</span>
                <svg width="32" height="32" viewBox="0 0 32 32" fill="none" aria-hidden="true">
                  <path d="M5 15L27 5L20 27L15 18L5 15Z" fill="#FFFFFF" stroke="#151515" strokeWidth="2" strokeLinejoin="round" />
                </svg>
              </div>
              <div className="step-body">
                <h3>Preview &amp; submit</h3>
                <p>Inspect the real monochrome thermal-paper preview, sign your nickname if you like, and hit print.</p>
              </div>
            </article>

            <article className="step-card">
              <div className="step-top">
                <span className="step-num" style={{ background: 'var(--lime)' }}>03 · WALL</span>
                <svg width="32" height="32" viewBox="0 0 32 32" fill="none" aria-hidden="true">
                  <rect x="7" y="5" width="18" height="22" rx="2" fill="#FFFFFF" stroke="#151515" strokeWidth="2" />
                  <rect x="12" y="2" width="8" height="5" fill="#FF6B70" stroke="#151515" strokeWidth="1.6" />
                  <rect x="10" y="9" width="12" height="10" fill="#FFF9C7" stroke="#151515" strokeWidth="1.6" />
                </svg>
              </div>
              <div className="step-body">
                <h3>Join the wall</h3>
                <p>Your creation zips out of my little cat printer and gets taped onto my physical wall alongside strangers worldwide.</p>
              </div>
            </article>
          </div>
        </div>
      </div>

      {/* What Can You Print? */}
      <div className="section-block">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="nb-badge" style={{ background: 'var(--orange)' }}>Studio Modes</span>
              <h2 className="section-title" style={{ marginTop: '10px' }}>What can you print?</h2>
            </div>
            <p className="section-sub">Pick a starting point below to jump straight into the studio editor.</p>
          </div>

          <div className="cat-grid">
            <LaunchCard mode="photo">
              <div>
                <div className="cat-icon-box" style={{ background: 'var(--orange)' }}>
                  <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true">
                    <rect x="4" y="3" width="20" height="22" rx="2" fill="#FFFFFF" stroke="#151515" strokeWidth="2" />
                    <rect x="7" y="6" width="14" height="12" fill="#FFF9C7" stroke="#151515" strokeWidth="1.8" />
                    <circle cx="11.5" cy="10.5" r="1.8" fill="#151515" />
                  </svg>
                </div>
                <h3>PHOTO POLAROID</h3>
                <p>Upload a photograph, crop or rotate it, add a handwritten caption, and see it dithered for thermal paper.</p>
              </div>
              <span className="cat-go">Open Photo Studio →</span>
            </LaunchCard>

            <LaunchCard mode="quote">
              <div>
                <div className="cat-icon-box" style={{ background: 'var(--pink)' }}>
                  <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true">
                    <rect x="4" y="5" width="20" height="18" rx="3" fill="#FFFFFF" stroke="#151515" strokeWidth="2" />
                    <line x1="8" y1="11" x2="20" y2="11" stroke="#151515" strokeWidth="2" strokeLinecap="round" />
                    <line x1="8" y1="16" x2="16" y2="16" stroke="#151515" strokeWidth="2" strokeLinecap="round" />
                  </svg>
                </div>
                <h3>TINY WORDS</h3>
                <p>Quotes, tiny poems, midnight thoughts, little letters, and notes to a stranger's wall.</p>
              </div>
              <span className="cat-go">Write Something →</span>
            </LaunchCard>

            <LaunchCard mode="doodle">
              <div>
                <div className="cat-icon-box" style={{ background: 'var(--lime)' }}>
                  <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true">
                    <path d="M5 22L8 14L19 3L25 9L14 20L5 22Z" fill="#FFFFFF" stroke="#151515" strokeWidth="2" strokeLinejoin="round" />
                    <line x1="16" y1="6" x2="22" y2="12" stroke="#151515" strokeWidth="2" />
                  </svg>
                </div>
                <h3>DOODLES</h3>
                <p>Draw something yourself in pure black thermal ink—cats, ghosts, spirals, or your lunch.</p>
              </div>
              <span className="cat-go">Grab a Pen →</span>
            </LaunchCard>

            <LaunchCard mode="template" surprise>
              <div>
                <div className="cat-icon-box" style={{ background: 'var(--blue)' }}>
                  <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true">
                    <path d="M14 3L17.2 10.8L25 14L17.2 17.2L14 25L10.8 17.2L3 14L10.8 10.8Z" fill="#FFF9C7" stroke="#151515" strokeWidth="2" strokeLinejoin="round" />
                  </svg>
                </div>
                <h3>SURPRISE ME</h3>
                <p>Don't know where to start? Roll a random creative template and make it yours in seconds.</p>
              </div>
              <span className="cat-go">Roll a Template →</span>
            </LaunchCard>
          </div>
        </div>
      </div>

      {/* The Wall Preview on Home */}
      <div className="section-block">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="nb-badge" style={{ background: 'var(--coral)' }}>Fresh Off The Printer</span>
              <h2 className="section-title" style={{ marginTop: '10px' }}>Peek at The Wall</h2>
              <p className="section-sub">A growing collage of Polaroids, tiny poems, doodles, and receipts from everywhere.</p>
            </div>
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <Link href="/wall" className="nb-btn">Explore Full Wall</Link>
              <Link href="/studio" className="nb-btn nb-btn-lime">Add something to the wall →</Link>
            </div>
          </div>

          <WallGalleryClient
            variant="home"
            initialEntries={wallData.entries}
            initialTotal={wallData.total}
          />
        </div>
      </div>

      {/* About Section on Home */}
      <div className="section-block">
        <div className="container">
          <div className="about-card">
            <div className="about-story">
              <span className="nb-badge" style={{ background: 'var(--blue)', marginBottom: '14px' }}>About This Little Experiment</span>
              <h2 className="section-title" style={{ marginBottom: '16px' }}>Why put the internet on a wall?</h2>
              <p>One day I thought: what if the internet could send physical things to a random person's wall?</p>
              <p>So I got a tiny cat printer.</p>
              <p>Now you can send me a photograph, a poem, a silly drawing or just a random thought. I'll print it, stick it on my wall, and let this little collection grow.</p>
              <p style={{ fontWeight: 700 }}>No big reason. Just because it's fun.</p>
              <div style={{ marginTop: '18px' }}>
                <Link href="/studio" className="nb-btn nb-btn-coral">Your creation deserves a wall →</Link>
              </div>
            </div>

            <div className="studio-specs">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
                <h3 style={{ fontSize: '1.2rem' }}>Tiny Studio Specs</h3>
                <span className="hand-note">meow</span>
              </div>
              <div className="spec-row"><span>Printer</span><strong className="mono">Mini Cat Thermal</strong></div>
              <div className="spec-row"><span>Paper Roll</span><strong className="mono">58mm / 80mm</strong></div>
              <div className="spec-row"><span>Ink Used</span><strong className="mono">Zero (Heat only!)</strong></div>
              <div className="spec-row"><span>Output</span><strong className="mono">2-bit · 4 shades</strong></div>
              <div className="spec-row"><span>Supervisor</span><strong className="mono">1 Sleepy Cat</strong></div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
