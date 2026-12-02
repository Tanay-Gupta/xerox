'use client';

import { useRouter } from 'next/navigation';

/** Home "What can you print?" card — a real <button> like the original, routing into the studio. */
export default function LaunchCard({ mode, surprise = false, children }) {
  const router = useRouter();
  const href = `/studio?mode=${mode}${surprise ? '&surprise=1' : ''}`;
  return (
    <button
      type="button"
      className="cat-card"
      data-launch-mode={mode}
      onMouseEnter={() => router.prefetch(href)}
      onClick={() => router.push(href)}
    >
      {children}
    </button>
  );
}
