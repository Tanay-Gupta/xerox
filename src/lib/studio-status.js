'use client';

/**
 * Tiny shared store so the navbar pill, hero line and footer count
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

const HOW_IT_PRINTS =
  'Your print shows up on the online wall right away. The tablet next to my printer picks it up and prints the paper copy.';

/** Plain-words labels for the navbar pill, the hero line and the footer. */
export function describeStatus({ status, error, loaded }) {
  if (error) {
    return {
      dotClass: 'status-dot error',
      navText: 'Offline',
      message: 'Can’t reach the printer right now. Give it a minute.',
      popoverCopy: 'I can’t reach the printer right now. Give it a minute and try again.',
      queue: '–',
      total: null
    };
  }
  if (!loaded || !status) {
    return {
      dotClass: 'status-dot',
      navText: 'Open for prints',
      message: 'Open for prints',
      popoverCopy: HOW_IT_PRINTS,
      queue: '…',
      total: null
    };
  }
  const open = status.available !== false;
  return {
    dotClass: 'status-dot' + (open ? '' : ' napping'),
    navText: open ? 'Open for prints' : 'Printer’s asleep',
    message: open ? 'Open for prints' : 'The printer’s asleep, so new prints wait in line',
    popoverCopy: open
      ? HOW_IT_PRINTS
      : 'The printer’s asleep right now. You can still send something. It goes on the online wall now and prints when the cat wakes up.',
    queue: String(status.queueLength ?? 0),
    total: Number.isFinite(status.totalPrints) ? status.totalPrints : null
  };
}
