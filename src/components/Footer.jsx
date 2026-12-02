import Link from 'next/link';
import FooterPrintCount from '@/components/FooterPrintCount';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
              <span className="brand-mark" style={{ background: 'var(--white)' }} aria-hidden="true">
                <svg width="22" height="22" viewBox="0 0 28 28" fill="none">
                  <path d="M5 10L7 4L11.5 8H16.5L21 4L23 10V21C23 22.1 22.1 23 21 23H7C5.9 23 5 22.1 5 21V10Z" fill="#FFFDF2" stroke="#151515" strokeWidth="2" />
                  <circle cx="11" cy="14" r="1.4" fill="#151515" />
                  <circle cx="17" cy="14" r="1.4" fill="#151515" />
                </svg>
              </span>
              <strong style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem' }}>Pawprint Club</strong>
            </div>
            <p style={{ margin: '0', maxWidth: '340px', fontSize: '0.95rem' }}>Send me something. I'll print it on my tiny cat printer and put it on my wall.</p>
          </div>
  
          <div className="footer-links">
            <strong style={{ fontFamily: 'var(--font-mono)', fontSize: '0.78rem', textTransform: 'uppercase' }}>Explore</strong>
            <Link href="/" className="footer-link-btn">Home</Link>
            <Link href="/studio" className="footer-link-btn">Make a Print</Link>
            <Link href="/wall" className="footer-link-btn">The Wall</Link>
            <Link href="/about" className="footer-link-btn">About</Link>
          </div>
  
          <div>
            <strong style={{ fontFamily: 'var(--font-mono)', fontSize: '0.78rem', textTransform: 'uppercase', display: 'block', marginBottom: '8px' }}>Studio Stats</strong>
            <div className="mono" style={{ fontSize: '0.86rem', marginBottom: '6px' }}>
              Prints on wall: <FooterPrintCount />
            </div>
            <div className="mono" style={{ fontSize: '0.86rem' }}>
              Instagram: <strong>@pawprintclub.wall</strong> (soon)
            </div>
          </div>
        </div>
  
        <div className="footer-bottom">
          <span>Made with a little help from a cat.</span>
          <span className="footer-signature">
            Built &amp; taped up by <span className="hand-note footer-sign-name">Tanay Gupta</span> · Bangalore
          </span>
        </div>
      </div>
    </footer>
  );
}
