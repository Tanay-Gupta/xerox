/**
 * Small helpers for showing prints on the wall.
 */

export function safeImageSrc(src) {
  const value = String(src || '').trim();
  if (/^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(value)) {
    return value;
  }
  try {
    const parsed = new URL(value);
    if (
      parsed.protocol === 'https:' ||
      (parsed.protocol === 'http:' && (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1'))
    ) {
      return parsed.href;
    }
  } catch {
    // Invalid URL
  }
  return '';
}

const TAPES = ['#f0b48f', '#e6cf9f', '#cfc4b8', '#e9a98c', '#dcd3c4'];

/** Always the same tape for the same print, picked from a few soft paper colours. */
export function tapeFor(item) {
  const id = String(item?.id || '');
  let n = 0;
  for (let i = 0; i < id.length; i += 1) n = (n * 31 + id.charCodeAt(i)) % 9973;
  return TAPES[n % TAPES.length];
}

export function safeRotation(r) {
  const n = Number(r);
  return Number.isFinite(n) ? Math.max(-4, Math.min(4, n)) : 0;
}
