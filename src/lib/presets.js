/**
 * Safe rendering helpers shared by Wall components (same rules as the original index.html).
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

export function safeColor(c) {
  return /^#[0-9A-Fa-f]{3,8}$/.test(String(c || '')) ? c : '#FFF9C7';
}

export function safeRotation(r) {
  const n = Number(r);
  return Number.isFinite(n) ? Math.max(-4, Math.min(4, n)) : 0;
}
