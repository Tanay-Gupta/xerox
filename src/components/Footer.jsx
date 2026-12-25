'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Art from '@/components/Art';
import Reveal from '@/components/Reveal';
import { ICONS, catHtml } from '@/lib/art';
import { OWNER } from '@/lib/site';
import { describeStatus, useStudioStatus } from '@/lib/studio-status';

const CAT = catHtml();

export default function Footer() {
  const pathname = usePathname() || '/';
  const { total } = describeStatus(useStudioStatus());

  return (
    <Reveal as="footer" className="site-footer" amount={0.1}>
      {pathname.startsWith('/studio') ? null : (
        <div className="container">
          <p className="footer-line">There’s still room on the wall.</p>
          <p className="footer-count">{total === null ? 'Yours would look good up there.' : `${total} prints are up so far. Yours could be next.`}</p>
          <Link href="/studio" className="btn btn-primary btn-lg">Make a print</Link>
          <div className="footer-cat" aria-hidden="true"><Art svg={CAT} /></div>
        </div>
      )}
      <div className="footer-bottom">
        <div className="container">
          <nav className="footer-links" aria-label="Footer">
            <Link href="/studio">Make a print</Link>
            <Link href="/wall">The wall</Link>
            <Link href="/about">About</Link>
            <a href={OWNER.instagram} target="_blank" rel="noopener noreferrer"><Art svg={ICONS.instagram} /> {OWNER.instagramHandle}</a>
          </nav>
          <p>Made for fun by <a href={OWNER.portfolio} target="_blank" rel="noopener noreferrer">{OWNER.name}</a></p>
        </div>
      </div>
    </Reveal>
  );
}
