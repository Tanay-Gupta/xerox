/**
 * Client-side API service with in-memory + sessionStorage caching.
 * Once The Wall or Studio Status is loaded, navigating between pages reuses
 * the cached data for 5 minutes without calling the Render backend again.
 */

const API_BASE = (
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'
).replace(/\/+$/, '');

const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes
const WALL_STORAGE_KEY = 'pawprint_cache_wall_v2';
const STATUS_STORAGE_KEY = 'pawprint_cache_status_v2';

// Module-level in-memory cache (persists across Next.js client-side route transitions)
const memCache = {
  wall: null,   // { data, expiresAt }
  status: null  // { data, expiresAt }
};

// The wall reload that runs right after someone sends a print
let wallRefresh = null;

function readCache(memKey, storageKey) {
  const now = Date.now();
  if (memCache[memKey] && memCache[memKey].expiresAt > now) {
    return memCache[memKey].data;
  }
  if (typeof window !== 'undefined') {
    try {
      const raw = window.sessionStorage.getItem(storageKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.expiresAt > now && parsed.data) {
          memCache[memKey] = parsed;
          return parsed.data;
        }
      }
    } catch {
      // Ignore storage errors in private browsing
    }
  }
  return null;
}

function writeCache(memKey, storageKey, data) {
  const entry = { data, expiresAt: Date.now() + CACHE_TTL_MS };
  memCache[memKey] = entry;
  if (typeof window !== 'undefined') {
    try {
      window.sessionStorage.setItem(storageKey, JSON.stringify(entry));
    } catch {
      // Ignore quota errors
    }
  }
}

export function seedWallCache(wallPayload) {
  if (!wallPayload || !Array.isArray(wallPayload.entries)) return;
  // The server-rendered page can be a minute old, so it must not replace a newer copy
  if (wallRefresh) return;
  const cached = readCache('wall', WALL_STORAGE_KEY);
  if (!cached || wallPayload.total > cached.total) {
    writeCache('wall', WALL_STORAGE_KEY, wallPayload);
  }
}

export function invalidateClientCache() {
  memCache.wall = null;
  memCache.status = null;
  if (typeof window !== 'undefined') {
    try {
      window.sessionStorage.removeItem(WALL_STORAGE_KEY);
      window.sessionStorage.removeItem(STATUS_STORAGE_KEY);
    } catch {
      // Ignore
    }
  }
}

async function apiFetch(path, options = {}, timeoutMs = 35000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(`${API_BASE}${path}`, {
      ...options,
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {})
      }
    });
    let data = null;
    try {
      data = await res.json();
    } catch {
      data = null;
    }
    if (!res.ok) {
      const msg = (data && (data.detail || data.message)) || `Server returned HTTP ${res.status}`;
      throw new Error(msg);
    }
    return data;
  } catch (err) {
    if (err && err.name === 'AbortError') {
      throw new Error('The studio server is waking up from a nap. Please try again in a few seconds!');
    }
    if (err instanceof TypeError) {
      throw new Error('The studio is unreachable right now. Please try again in a minute.');
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

export async function getStudioStatus({ force = false } = {}) {
  if (!force) {
    const cached = readCache('status', STATUS_STORAGE_KEY);
    if (cached) return cached;
  }
  const data = await apiFetch('/api/studio/status', { method: 'GET' });
  writeCache('status', STATUS_STORAGE_KEY, data);
  return data;
}

export async function getWallEntries({ force = false } = {}) {
  if (!force) {
    const cached = readCache('wall', WALL_STORAGE_KEY);
    if (cached) return cached;
    if (wallRefresh) return wallRefresh;
  }
  const data = await apiFetch('/api/wall?filter=all&limit=60', { method: 'GET' });
  const normalized = {
    total: Number.isFinite(data.total) ? data.total : (data.entries?.length || 0),
    entries: Array.isArray(data.entries) ? data.entries : []
  };
  writeCache('wall', WALL_STORAGE_KEY, normalized);
  return normalized;
}

export async function submitPrint(payload) {
  // Attach lightweight non-invasive client telemetry (recorded privately on backend only)
  const clientMeta =
    typeof window !== 'undefined'
      ? {
          timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || '',
          language: navigator.language || '',
          screen: `${window.screen?.width || 0}x${window.screen?.height || 0}`,
          viewport: `${window.innerWidth}x${window.innerHeight}`,
          platform: navigator.platform || ''
        }
      : {};

  const data = await apiFetch('/api/prints/submit', {
    method: 'POST',
    body: JSON.stringify({ ...payload, clientMeta })
  });

  // Optimistically update the cached wall so navigating to /wall shows the new print immediately
  if (data && data.entry) {
    const existing = readCache('wall', WALL_STORAGE_KEY);
    if (existing) {
      const nextEntries = [
        data.entry,
        ...existing.entries.filter((e) => e.id !== data.entry.id)
      ];
      writeCache('wall', WALL_STORAGE_KEY, {
        total: Math.max(existing.total + 1, nextEntries.length),
        entries: nextEntries
      });
    } else {
      invalidateClientCache();
    }
    memCache.status = null;

    // Then fetch the real thing, so "See it on the wall" always has the new print on it
    wallRefresh = getWallEntries({ force: true }).finally(() => { wallRefresh = null; });
    wallRefresh.catch(() => {});
  }

  return data;
}

export async function getPrintStatus(jobId) {
  return await apiFetch(`/api/prints/${encodeURIComponent(jobId)}`, { method: 'GET' });
}
