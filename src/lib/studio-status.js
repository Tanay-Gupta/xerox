'use client';

/**
 * Tiny shared store so the hero line, the studio and the footer count
 * all reflect the same studio status result.
 */
import { useEffect, useState } from 'react';
import { getStudioStatus } from '@/lib/api';

let snapshot = { status: null, error: null, loaded: false };
const listeners = new Set();
let inflight = null;

function emit(next) {
  snapshot = next;
  listeners.forEach((fn) => fn(snapshot));
}

export function refreshStudioStatus({ force = false } = {}) {
  if (inflight && !force) return inflight;
  inflight = getStudioStatus({ force })
    .then((status) => emit({ status, error: null, loaded: true }))
    .catch((err) => emit({ status: null, error: err?.message || 'Status unavailable', loaded: true }))
    .finally(() => {
      inflight = null;
    });
  return inflight;
}

/** Read the latest status without subscribing (no re-render). */
export function getStudioSnapshot() {
  return snapshot;
}

export function useStudioStatus() {
  const [state, setState] = useState(snapshot);
  useEffect(() => {
    listeners.add(setState);
    setState(snapshot);
    if (!snapshot.loaded) refreshStudioStatus();
    return () => listeners.delete(setState);
  }, []);
  return state;
}

/** The same status in plain words, for the hero line and the footer. */
export function describeStatus({ status, error }) {
  const total = Number.isFinite(status?.totalPrints) ? status.totalPrints : null;
  if (error) return { dotClass: 'dot is-off', message: 'The cat isn’t answering right now. Try again in a minute.', total };
  if (status?.available === false) return { dotClass: 'dot is-asleep', message: 'The cat’s asleep. Send one anyway, it prints when it wakes up.', total };
  return { dotClass: 'dot', message: 'The cat’s awake', total };
}
