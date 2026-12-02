import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="section-block" style={{ paddingTop: '28px' }}>
      <div className="container">
        <div className="state-banner" style={{ maxWidth: '560px', margin: '0 auto', background: 'var(--yellow)' }}>
          <span className="nb-badge" style={{ background: 'var(--coral)', marginBottom: '14px' }}>404 · Paper Jam</span>
          <h1 className="section-title" style={{ margin: '10px 0 12px' }}>The cat ate this page.</h1>
          <p style={{ margin: '0 0 20px' }}>We checked the thermal roll and the corkboard, but this page doesn&apos;t exist.</p>
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link href="/" className="nb-btn nb-btn-coral">Back Home →</Link>
            <Link href="/wall" className="nb-btn">Visit The Wall</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
