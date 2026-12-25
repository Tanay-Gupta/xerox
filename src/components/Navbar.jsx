'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import Art from '@/components/Art';
import { ICONS, LOGO_SVG } from '@/lib/art';
import { describeStatus, refreshStudioStatus, useStudioStatus } from '@/lib/studio-status';

const NAV_ITEMS = [
  { href: '/', label: 'Home' },
  { href: '/studio', label: 'Make a print' },
  { href: '/wall', label: 'The wall' },
  { href: '/about', label: 'About' }
];

function isActivePath(pathname, href) {
  return href === '/' ? pathname === '/' : pathname.startsWith(href);
}

export default function Navbar() {
  const pathname = usePathname() || '/';
  const d = describeStatus(useStudioStatus());

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [popoverOpen, setPopoverOpen] = useState(false);
  const linksRef = useRef(null);
  const popoverRef = useRef(null);
  const triggerRef = useRef(null);
  const menuBtnRef = useRef(null);

  useEffect(() => {
    setDrawerOpen(false);
    setPopoverOpen(false);
  }, [pathname]);

  // Slide the yellow pill under the current link
  useEffect(() => {
    const links = linksRef.current;
    if (!links) return undefined;
    const place = () => {
      const active = links.querySelector('[aria-current="page"]');
      links.classList.toggle('has-active', !!active);
      if (!active || !active.offsetWidth) return;
      links.style.setProperty('--pill-x', `${active.offsetLeft}px`);
      links.style.setProperty('--pill-w', `${active.offsetWidth}px`);
    };
    place();
    const ro = new ResizeObserver(place); // also catches the web font swapping in
    ro.observe(links);
    return () => ro.disconnect();
  }, [pathname]);

  useEffect(() => {
    if (!popoverOpen && !drawerOpen) return undefined;
    function onDocClick(e) {
      if (popoverRef.current?.contains(e.target) || triggerRef.current?.contains(e.target)) return;
      setPopoverOpen(false);
    }
    function onKey(e) {
      if (e.key !== 'Escape') return;
      if (popoverOpen) {
        setPopoverOpen(false);
        triggerRef.current?.focus();
      } else {
        setDrawerOpen(false);
        menuBtnRef.current?.focus();
      }
    }
    document.addEventListener('click', onDocClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('click', onDocClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [popoverOpen, drawerOpen]);

  function togglePopover() {
    const next = !popoverOpen;
    setPopoverOpen(next);
    if (next) {
      setDrawerOpen(false);
      refreshStudioStatus({ force: true });
    }
  }

  return (
    <header className="site-header">
      <nav className="nav-shell" aria-label="Main navigation">
        <Link href="/" className="brand-link" aria-label="Pawprint Club, home">
          <Art svg={LOGO_SVG} className="brand-mark" />
          <span>Pawprint Club</span>
        </Link>

        <div className="nav-links" ref={linksRef}>
          <span className="nav-pill" aria-hidden="true" />
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="nav-link"
              aria-current={isActivePath(pathname, item.href) ? 'page' : undefined}
            >
              {item.label}
            </Link>
          ))}
        </div>

        <div className="nav-actions">
          <button
            ref={triggerRef}
            type="button"
            className="status-trigger"
            aria-expanded={popoverOpen}
            aria-controls="statusPopover"
            aria-label={`Printer status: ${d.navText}`}
            onClick={togglePopover}
          >
            <span className={d.dotClass} aria-hidden="true" />
            <span className="status-text">{d.navText}</span>
          </button>

          <button
            ref={menuBtnRef}
            type="button"
            className={`menu-btn${drawerOpen ? ' is-open' : ''}`}
            aria-label={drawerOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={drawerOpen}
            aria-controls="mobileDrawer"
            onClick={() => {
              setDrawerOpen((o) => !o);
              setPopoverOpen(false);
            }}
          >
            <span />
            <span />
          </button>
        </div>

        <div
          ref={popoverRef}
          className={`status-popover${popoverOpen ? ' open' : ''}`}
          id="statusPopover"
          role="dialog"
          aria-label="Printer status"
          inert={!popoverOpen}
        >
          <p className="status-copy" aria-live="polite">{d.popoverCopy}</p>
          <dl>
            <div><dt>On the wall</dt><dd>{d.total === null ? '…' : d.total}</dd></div>
            <div><dt>In line to print</dt><dd>{d.queue}</dd></div>
          </dl>
        </div>
      </nav>

      <div className={`mobile-drawer${drawerOpen ? ' open' : ''}`} id="mobileDrawer" inert={!drawerOpen}>
        {NAV_ITEMS.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="drawer-link"
            aria-current={isActivePath(pathname, item.href) ? 'page' : undefined}
            onClick={() => setDrawerOpen(false)}
          >
            {item.label}
            <Art svg={ICONS.arrow} />
          </Link>
        ))}
      </div>
    </header>
  );
}
