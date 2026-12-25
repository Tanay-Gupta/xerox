'use client';

import { useCallback, useEffect, useState } from 'react';
import { getWallEntries, seedWallCache } from '@/lib/api';

/** Loads the wall: server-rendered entries first, then anything newer this browser knows about. */
export function useWall(initialEntries, initialTotal) {
  const [entries, setEntries] = useState(initialEntries);
  const [total, setTotal] = useState(initialTotal || initialEntries.length);
  const [loading, setLoading] = useState(initialEntries.length === 0);
  const [error, setError] = useState('');

  const load = useCallback(async (force) => {
    setLoading(true);
    setError('');
    try {
      const res = await getWallEntries({ force });
      setEntries(res.entries);
      setTotal(res.total);
      return res;
    } catch (err) {
      setError(err.message || 'The wall didn’t load.');
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (initialEntries.length === 0) {
      load(false);
      return;
    }
    seedWallCache({ total: initialTotal || initialEntries.length, entries: initialEntries });
    // Picks up a print this visitor sent a moment ago, before the page itself refreshes
    getWallEntries({ force: false })
      .then((res) => {
        if (res.total >= (initialTotal || initialEntries.length)) {
          setEntries(res.entries);
          setTotal(res.total);
        }
      })
      .catch(() => {});
  }, [initialEntries, initialTotal, load]);

  return { entries, total, loading, error, load };
}

/** Which print is open, where it was lifted from, and moving to its neighbours. */
export function useOpenPrint(list) {
  const [open, setOpen] = useState(null);
  const select = useCallback((item, origin) => setOpen({ item, origin }), []);
  const close = useCallback(() => setOpen(null), []);
  const step = useCallback(
    (by) => setOpen((now) => {
      if (!now) return now;
      const at = list.findIndex((e) => e.id === now.item.id);
      return { ...now, item: list[(at + by + list.length) % list.length] };
    }),
    [list]
  );
  return { open, select, close, step: list.length > 1 ? step : null };
}
