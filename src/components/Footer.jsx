'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Art from '@/components/Art';
import Reveal from '@/components/Reveal';
import { ICONS, calicoSvg } from '@/lib/art';
import { OWNER } from '@/lib/site';
import { describeStatus, useStudioStatus } from '@/lib/studio-status';

const WORDMARK = 'Pawprint Club';

export default function Footer() {
  const pathname = usePathname() || '/';
  const { total } = describeStatus(useStudioStatus());

  return (
    <Reveal as="footer" className="site-footer" amount={0.1}>
      <div className="footer-peek" aria-hidden="true">
        <Art svg={calicoSvg('foot')} />
        <i /><i />
      </div>
      <div className="container">
        <div className="footer-top">
          <p className="footer-line">
            {total === null ? 'There’s still room on the wall.' : `${total} prints up so far. There’s still room.`}
          </p>
          {pathname.startsWith('/studio') ? null : (
            <Link href="/studio" className="btn btn-lime btn-lg">
              Make a print <Art svg={ICONS.arrow} />
            </Link>
          )}
        </div>

        <p className="footer-wordmark" aria-label={WORDMARK}>
          {Array.from(WORDMARK).map((ch, i) => (
            <span key={i} aria-hidden="true" style={{ '--i': i }}>{ch === ' ' ? ' ' : ch}</span>
          ))}
        </p>

        <div className="footer-bottom">
          <nav className="footer-links" aria-label="Footer">
            <Link href="/studio">Make a print</Link>
            <Link href="/wall">The wall</Link>
            <Link href="/about">About</Link>
            <a href={OWNER.instagram} target="_blank" rel="noopener noreferrer">
              <Art svg={ICONS.instagram} /> {OWNER.instagramHandle}
            </a>
          </nav>
          <p>
            Built and taped up by{' '}
            <a className="footer-sign" href={OWNER.portfolio} target="_blank" rel="noopener noreferrer">{OWNER.name}</a>
          </p>
        </div>
      </div>
    </Reveal>
  );
}
