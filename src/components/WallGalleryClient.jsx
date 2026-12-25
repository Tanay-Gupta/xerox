'use client';

import Link from 'next/link';
import { useMemo, useState, useSyncExternalStore } from 'react';
import Art from '@/components/Art';
import Reveal from '@/components/Reveal';
import { useToast } from '@/components/ToastProvider';
import WallCard from '@/components/WallCard';
import WallDetailModal from '@/components/WallDetailModal';
import { WallError, WallSkeleton } from '@/components/WallNotice';
import { ICONS } from '@/lib/art';
import { pageWidth } from '@/lib/screen';
import { useOpenPrint, useWall } from '@/lib/use-wall';

const FILTERS = [
  { key: 'all', label: 'Everything' },
  { key: 'photo', label: 'Photos' },
  { key: 'quote', label: 'Words' },
  { key: 'poem', label: 'Poems' },
  { key: 'doodle', label: 'Doodles' },
  { key: 'template', label: 'Cards' }
];

/* How many columns fit. Prints are dealt out left to right, so the newest are always on top
   and nothing jumps between columns while images load. */
const BREAKPOINTS = [[1240, 5], [960, 4], [640, 3]];
const columnsNow = () => BREAKPOINTS.find(([w]) => pageWidth() >= w)?.[1] ?? 2;
const onResize = (cb) => {
  window.addEventListener('resize', cb);
  return () => window.removeEventListener('resize', cb);
};

export default function WallGalleryClient({ initialEntries = [], initialTotal = 0 }) {
  const { showToast } = useToast();
  const { entries, total, loading, error, load } = useWall(initialEntries, initialTotal);
  const [filter, setFilter] = useState('all');
  const count = useSyncExternalStore(onResize, columnsNow, () => 4);

  const shown = useMemo(
    () => (filter === 'all' ? entries : entries.filter((e) => e.type === filter)),
    [entries, filter]
  );
  const columns = useMemo(
    () => Array.from({ length: count }, (_, c) => shown.map((item, i) => ({ item, i })).filter(({ i }) => i % count === c)),
    [shown, count]
  );
  const { open, select, close, step } = useOpenPrint(shown);

  const isEmpty = !entries.length;
  let summary = `${shown.length} ${shown.length === 1 ? 'print' : 'prints'}`;
  if (filter === 'all' && total > shown.length) summary = `Latest ${shown.length} of ${total} prints`;
  if (isEmpty) summary = loading ? 'Loading…' : '';

  return (
    <section className="wall-page" aria-labelledby="wallTitle">
      <div className="container wall-head">
        <div>
          <h1 className="page-title" id="wallTitle" tabIndex={-1}>The wall</h1>
          <p className="lede">Little notes from people all over. Newest first.</p>
        </div>
        <Link href="/studio" className="btn btn-primary btn-lg">Add yours</Link>
      </div>

      <div className="container filter-bar">
        <div className="filter-pills" role="group" aria-label="Show">
          {FILTERS.map((f) => (
            <button key={f.key} type="button" className="chip" aria-pressed={filter === f.key} onClick={() => setFilter(f.key)}>
              {f.label}
            </button>
          ))}
        </div>
        <p className="wall-count">
          <span aria-live="polite">{summary}</span>
          <button
            type="button"
            className={`btn btn-icon btn-sm${loading ? ' is-spinning' : ''}`}
            aria-label="Check for new prints"
            title="Check for new prints"
            disabled={loading}
            onClick={async () => {
              const newest = entries[0]?.id;
              const res = await load(true);
              if (res) showToast(res.entries[0]?.id === newest ? 'Nothing new yet.' : 'New prints are up.');
            }}
          >
            <Art svg={ICONS.rotateRight} />
          </button>
        </p>
      </div>

      <div className="wall-board">
        {loading && isEmpty ? <WallSkeleton count={8} /> : null}
        {error ? <WallError message={error} onRetry={() => load(true)} /> : null}
        {!loading && !error && !shown.length ? (
          <div className="wall-note">
            <h3>{isEmpty ? 'Nothing up yet' : 'None of these yet'}</h3>
            <p>{isEmpty ? 'The whole wall is free. Want to go first?' : 'You could send the first one.'}</p>
            <Link href={filter === 'all' ? '/studio' : `/studio?mode=${filter}`} className="btn btn-primary">Make a print</Link>
          </div>
        ) : null}
        {shown.length ? (
          <div className="wall-columns" key={filter}>
            {columns.map((col, c) => (
              <div className="wall-column" key={c}>
                {col.map(({ item, i }) => (
                  <Reveal className="wall-cell" key={item.id} amount={0.1}>
                    <WallCard item={item} index={c} eager={i < count} onSelect={select} />
                  </Reveal>
                ))}
              </div>
            ))}
          </div>
        ) : null}
      </div>
      <WallDetailModal item={open?.item} origin={open?.origin} onClose={close} onStep={step} />
    </section>
  );
}
