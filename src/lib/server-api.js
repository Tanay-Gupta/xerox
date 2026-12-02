/**
 * Server-side data fetchers for Next.js App Router Server Components.
 * Uses Next.js ISR (`next: { revalidate: 60 }`) so Vercel caches responses from Render
 * for 60 seconds — hiding Render Free cold starts and avoiding repeat backend calls.
 */

const API_BASE = (
  process.env.API_INTERNAL_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  'http://localhost:8000'
).replace(/\/+$/, '');

export async function fetchWallServer(limit = 60) {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    const res = await fetch(`${API_BASE}/api/wall?filter=all&limit=${limit}`, {
      next: { revalidate: 60 },
      signal: controller.signal
    });
    clearTimeout(timer);
    if (!res.ok) return { total: 0, entries: [], fetchedFromServer: false };
    const data = await res.json();
    return {
      total: Number.isFinite(data.total) ? data.total : (data.entries?.length || 0),
      entries: Array.isArray(data.entries) ? data.entries : [],
      fetchedFromServer: true
    };
  } catch {
    return { total: 0, entries: [], fetchedFromServer: false };
  }
}

export async function fetchStudioStatusServer() {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 6000);
    const res = await fetch(`${API_BASE}/api/studio/status`, {
      next: { revalidate: 60 },
      signal: controller.signal
    });
    clearTimeout(timer);
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}
