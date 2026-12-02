'use client';

import Link from 'next/link';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { getWallEntries, seedWallCache } from '@/lib/api';
import { useToast } from '@/components/ToastProvider';
import WallCard from '@/components/WallCard';
import WallDetailModal from '@/components/WallDetailModal';

const FILTERS = [
  { key: 'all', label: 'All Prints' },
  { key: 'photo', label: 'Photo Polaroids' },
  { key: 'quote', label: 'Quotes & Words' },
  { key: 'poem', label: 'Tiny Poems' },
  { key: 'doodle', label: 'Doodles' },
  { key: 'template', label: 'Templates' }
];

/**
 * variant="home" -> only the corkboard with the latest 4 prints (Home "Peek at The Wall")
 * variant="full" -> the complete Wall view (header, filters, counter, corkboard)
 */
export default function WallGalleryClient({ variant = 'full', initialEntries = [], initialTotal = 0 }) {
  const { showToast } = useToast();
  const [entries, setEntries] = useState(initialEntries);
  const [total, setTotal] = useState(initialTotal || initialEntries.length);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(initialEntries.length === 0);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState(null);

  const load = useCallback(async (force) => {
    setLoading(true);
    setError('');
    try {
      const res = await getWallEntries({ force });
      setEntries(res.entries);
      setTotal(res.total);
      return true;
    } catch (err) {
      setError(err.message || 'Could not load The Wall right now.');
      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (initialEntries.length > 0) {
      seedWallCache({ total: initialTotal || initialEntries.length, entries: initialEntries });
      // Pick up anything newer cached client-side (e.g. a print submitted moments ago)
      getWallEntries({ force: false })
        .then((res) => {
          if (res.entries.length >= initialEntries.length) {
            setEntries(res.entries);
            setTotal(res.total);
          }
        })
        .catch(() => {});
      setLoading(false);
      return;
    }
    load(false);
  }, [initialEntries, initialTotal, load]);

  const filtered = useMemo(
    () => (filter === 'all' ? entries : entries.filter((e) => e.type === filter)),
    [entries, filter]
  );
  const visible = variant === 'home' ? entries.slice(0, 4) : filtered;
  const closeDetail = useCallback(() => setSelected(null), []);

  let gridContent;
  if (loading && entries.length === 0) {
    gridContent = [0, 1, 2, 3].map((i) => <div key={i} className="skeleton-card" aria-hidden="true"></div>);
  } else if (error) {
    gridContent = (
      <div className="state-banner" role="alert" style={{ gridColumn: '1 / -1', background: 'var(--coral)' }}>
        <h3 style={{ fontSize: '1.3rem', marginBottom: '8px' }}>Oops! Couldn&apos;t load The Wall</h3>
        <p style={{ margin: '0 0 14px' }}>{error}</p>
        <button type="button" className="nb-btn" onClick={() => load(true)}>Try Again</button>
      </div>
    );
  } else if (visible.length === 0) {
    gridContent =
      variant === 'home' ? (
        <div className="state-banner" style={{ gridColumn: '1 / -1' }}>
          <p style={{ margin: 0 }}>The wall is empty. Be the first print!</p>
        </div>
      ) : (
        <div className="state-banner" style={{ gridColumn: '1 / -1' }}>
          <h3 style={{ fontSize: '1.3rem', marginBottom: '8px' }}>No prints in this category yet!</h3>
          <p style={{ margin: '0 0 14px' }}>Be the very first one to tape something here.</p>
          <Link href="/studio" className="nb-btn nb-btn-lime">Make a Print →</Link>
        </div>
      );
  } else {
    gridContent = visible.map((item) => <WallCard key={item.id} item={item} onSelect={setSelected} />);
  }

  const board = (
    <div className="wall-board">
      <div
        id={variant === 'home' ? 'homeWallPreview' : 'wallGalleryContainer'}
        className="wall-grid"
        aria-busy={loading}
      >
        {gridContent}
      </div>
    </div>
  );

  if (variant === 'home') {
    return (
      <>
        {board}
        <WallDetailModal item={selected} onClose={closeDetail} />
      </>
    );
  }

  const countText = loading
    ? 'Loading prints…'
    : error
      ? 'Wall unavailable'
      : `Showing ${filtered.length} of ${filter === 'all' ? total : filtered.length} prints`;

  return (
    <section id="view-wall" className="view-section" aria-label="The Wall Gallery">
      <div className="section-block" style={{ paddingTop: '28px' }}>
        <div className="container">
          <div className="section-head">
            <div>
              <span className="nb-badge" style={{ background: 'var(--pink)' }}>The Physical Wall Archive</span>
              <h1 className="section-title" style={{ marginTop: '8px' }} tabIndex={-1}>The Wall</h1>
              <p className="section-sub">Every Polaroid, doodle, tiny poem, and stray thought printed by the cat printer.</p>
            </div>
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="nb-btn"
                id="refreshWallBtn"
                disabled={loading}
                onClick={async () => {
                  const ok = await load(true);
                  if (ok) showToast('Refreshed The Wall!');
                }}
              >
                ↻ Refresh Wall
              </button>
              <Link href="/studio" className="nb-btn nb-btn-lime">Add something to the wall →</Link>
            </div>
          </div>

          <div className="filter-bar">
            <div className="filter-pills" id="wallFilterPills" role="group" aria-label="Filter wall prints">
              {FILTERS.map((f) => (
                <button
                  key={f.key}
                  type="button"
                  className={`filter-btn${filter === f.key ? ' active' : ''}`}
                  aria-pressed={filter === f.key}
                  data-filter={f.key}
                  onClick={() => setFilter(f.key)}
                >
                  {f.label}
                </button>
              ))}
            </div>
            <div className="mono" style={{ fontSize: '0.82rem', fontWeight: 700 }} id="wallShowingCount" aria-live="polite">
              {countText}
            </div>
          </div>

          {board}
        </div>
      </div>
      <WallDetailModal item={selected} onClose={closeDetail} />
    </section>
  );
}
