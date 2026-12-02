'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { describeStatus, refreshStudioStatus, useStudioStatus } from '@/lib/studio-status';

const NAV_ITEMS = [
  { href: '/', label: 'Home' },
  { href: '/studio', label: 'Make a Print' },
  { href: '/wall', label: 'The Wall' },
  { href: '/about', label: 'About' }
];

function isActivePath(pathname, href) {
  return href === '/' ? pathname === '/' : pathname.startsWith(href);
}

export default function Navbar() {
  const pathname = usePathname() || '/';
  const statusState = useStudioStatus();
  const d = describeStatus(statusState);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [popoverOpen, setPopoverOpen] = useState(false);
  const popoverRef = useRef(null);
  const triggerRef = useRef(null);
  const menuBtnRef = useRef(null);

  // Close menus on route change
  useEffect(() => {
    setDrawerOpen(false);
    setPopoverOpen(false);
  }, [pathname]);

  // Outside click + Escape (same behaviour as the original prototype)
  useEffect(() => {
    function onDocClick(e) {
      if (!popoverOpen) return;
      if (popoverRef.current?.contains(e.target) || triggerRef.current?.contains(e.target)) return;
      setPopoverOpen(false);
    }
    function onKey(e) {
      if (e.key !== 'Escape') return;
      if (document.body.classList.contains('modal-open')) return;
      if (popoverOpen) {
        setPopoverOpen(false);
        triggerRef.current?.focus();
      } else if (drawerOpen) {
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

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 761px)');
    const onChange = (e) => {
      if (e.matches) setDrawerOpen(false);
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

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
      <div className="container">
        <nav className="nav-shell" aria-label="Main navigation">
          <Link href="/" className="brand-link" aria-label="Pawprint Club Home">
            <span className="brand-mark" aria-hidden="true">
              <svg width="24" height="24" viewBox="0 0 28 28" fill="none">
                <path d="M5 10L7 4L11.5 8H16.5L21 4L23 10V21C23 22.1 22.1 23 21 23H7C5.9 23 5 22.1 5 21V10Z" fill="#FFFFFF" stroke="#151515" strokeWidth="2" strokeLinejoin="round" />
                <circle cx="11" cy="14" r="1.4" fill="#151515" />
                <circle cx="17" cy="14" r="1.4" fill="#151515" />
                <path d="M12.5 16.5C13.3 17.5 14.7 17.5 15.5 16.5" stroke="#151515" strokeWidth="1.8" strokeLinecap="round" />
                <rect x="9" y="19" width="10" height="5" fill="#C9F04B" stroke="#151515" strokeWidth="1.8" />
              </svg>
            </span>
            <span>Pawprint Club</span>
          </Link>

          <div className="nav-links">
            {NAV_ITEMS.map((item) => {
              const active = isActivePath(pathname, item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`nav-link${active ? ' active' : ''}`}
                  aria-current={active ? 'page' : undefined}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>

          <div className="nav-actions">
            <button
              ref={triggerRef}
              type="button"
              className="status-trigger"
              id="statusTriggerBtn"
              aria-expanded={popoverOpen}
              aria-controls="statusPopover"
              title="Studio status"
              aria-label={`Studio status: ${d.navText}`}
              onClick={togglePopover}
            >
              <span className={d.dotClass} id="navStatusDot" aria-hidden="true"></span>
              <span className="status-text-desktop" id="navStatusText">{d.navText}</span>
            </button>

            <Link href="/studio" className="nb-btn nb-btn-lime nav-cta-desktop">Make Something</Link>

            <button
              ref={menuBtnRef}
              type="button"
              className="mobile-menu-btn"
              id="mobileMenuBtn"
              aria-label="Toggle menu"
              aria-expanded={drawerOpen}
              aria-controls="mobileDrawer"
              onClick={() => {
                setDrawerOpen((o) => !o);
                setPopoverOpen(false);
              }}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                <line x1="4" y1="7" x2="20" y2="7"></line>
                <line x1="4" y1="12" x2="20" y2="12"></line>
                <line x1="4" y1="17" x2="20" y2="17"></line>
              </svg>
            </button>
          </div>

          {/* Studio Printer Status Popover */}
          <div
            ref={popoverRef}
            className={`status-popover${popoverOpen ? ' open' : ''}`}
            id="statusPopover"
            role="dialog"
            aria-label="Studio Printer Status"
            tabIndex={-1}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
              <span className="nb-badge" style={{ background: 'var(--pink)' }}>Studio Status</span>
              <button
                type="button"
                id="closePopoverBtn"
                style={{ background: 'none', border: 'none', fontWeight: 800, cursor: 'pointer', fontSize: '1rem' }}
                aria-label="Close status popover"
                onClick={() => {
                  setPopoverOpen(false);
                  triggerRef.current?.focus();
                }}
              >
                ✕
              </button>
            </div>
            <p id="popoverStatusCopy" aria-live="polite" style={{ margin: '0 0 10px', fontSize: '0.9rem', fontWeight: 600 }}>{d.popoverCopy}</p>
            <div className="mono" style={{ fontSize: '0.74rem', background: 'var(--cream)', border: 'var(--border)', borderRadius: '8px', padding: '8px' }}>
              <div>Prints on the wall: <strong>{d.total === null ? '…' : d.total}</strong></div>
              <div>Waiting for paper: <strong id="popoverQueueCount">{d.queue}</strong></div>
              <div>Cat printer: <strong>hookup in progress</strong></div>
            </div>
          </div>
        </nav>

        {/* Mobile Drawer */}
        <div className={`mobile-drawer${drawerOpen ? ' open' : ''}`} id="mobileDrawer" aria-label="Mobile navigation">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`nav-link${isActivePath(pathname, item.href) ? ' active' : ''}`}
              onClick={() => setDrawerOpen(false)}
            >
              {item.label}
            </Link>
          ))}
          <Link href="/studio" className="nb-btn nb-btn-lime" style={{ width: '100%' }} onClick={() => setDrawerOpen(false)}>
            Make Something →
          </Link>
        </div>
      </div>
    </header>
  );
}
