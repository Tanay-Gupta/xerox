'use client';

/**
 * Tiny shared store so the Navbar pill, Hero status strip and Footer counter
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

/**
 * Honest, human labels for the navbar pill / hero strip.
 * Prints are pinned to The Wall straight away; the Raspberry Pi -> cat printer
 * hookup is still in progress, so we never claim the printer is "ready".
 */
const PRINTER_PENDING_COPY =
  'Your print goes straight onto The Wall. The cat printer hookup is still in progress, so paper copies will follow soon.';

export function describeStatus({ status, error, loaded }) {
  if (error) {
    return {
      dotClass: 'status-dot error',
      navText: 'Studio Offline',
      message: 'The studio is taking a nap. Try again in a bit.',
      popoverCopy: 'The studio is taking a nap right now. Give it a minute and try again.',
      queue: '—',
      total: null
    };
  }
  if (!loaded || !status) {
    return {
      dotClass: 'status-dot',
      navText: 'Wall Open',
      message: 'The Wall is open for prints.',
      popoverCopy: PRINTER_PENDING_COPY,
      queue: '…',
      total: null
    };
  }
  const open = status.available !== false;
  return {
    dotClass: 'status-dot' + (open ? '' : ' napping'),
    navText: open ? 'Wall Open' : 'Studio Napping',
    message: open ? 'The Wall is open for prints.' : 'The studio is napping. Prints will wait in line.',
    popoverCopy: PRINTER_PENDING_COPY,
    queue: String(status.queueLength ?? 0),
    total: Number.isFinite(status.totalPrints) ? status.totalPrints : null
  };
}
