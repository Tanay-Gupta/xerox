'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import Art from '@/components/Art';
import { ICONS, LOGO_SVG } from '@/lib/art';

const LINKS = [
  { href: '/wall', label: 'The wall' },
  { href: '/about', label: 'About' }
];

export default function Navbar() {
  const pathname = usePathname() || '/';
  const [open, setOpen] = useState(false);
  const [stuck, setStuck] = useState(false);
  const edgeRef = useRef(null);
  const menuBtnRef = useRef(null);
  const current = (href) => (pathname.startsWith(href) ? 'page' : undefined);

  useEffect(() => setOpen(false), [pathname]);

  // The bar only gets a background once the page has moved under it
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setStuck(!e.isIntersecting));
    io.observe(edgeRef.current);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key !== 'Escape') return;
      setOpen(false);
      menuBtnRef.current?.focus();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <>
      <span ref={edgeRef} aria-hidden="true" style={{ position: 'absolute', top: 0, height: 12, width: 1 }} />
      <header className={`site-header${stuck ? ' is-stuck' : ''}`}>
        <nav className="nav-shell" aria-label="Main navigation">
          <Link href="/" className="brand-link" aria-label="Pawprint Club, home">
            <Art svg={LOGO_SVG} className="brand-mark" />
            <span>Pawprint Club</span>
          </Link>
          <div className="nav-links">
            {LINKS.map((l) => (
              <Link key={l.href} href={l.href} className="nav-link" aria-current={current(l.href)}>{l.label}</Link>
            ))}
          </div>
          {pathname.startsWith('/studio') ? null : <Link href="/studio" className="btn btn-primary btn-sm nav-cta">Make a print</Link>}
          <button
            ref={menuBtnRef}
            type="button"
            className={`menu-btn${open ? ' is-open' : ''}`}
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            aria-controls="mobileDrawer"
            onClick={() => setOpen((o) => !o)}
          >
            <span />
            <span />
          </button>
        </nav>
        <div className={`mobile-drawer${open ? ' open' : ''}`} id="mobileDrawer" inert={!open}>
          {[{ href: '/studio', label: 'Make a print' }, ...LINKS].map((l) => (
            <Link key={l.href} href={l.href} className="drawer-link" aria-current={current(l.href)} onClick={() => setOpen(false)}>
              {l.label}
              <Art svg={ICONS.arrow} />
            </Link>
          ))}
        </div>
      </header>
    </>
  );
}
