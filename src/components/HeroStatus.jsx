'use client';

import { describeStatus, useStudioStatus } from '@/lib/studio-status';

export default function HeroStatus() {
  const d = describeStatus(useStudioStatus());
  return (
    <p className="hero-status">
      <span className={d.dotClass} aria-hidden="true" />
      <span aria-live="polite">{d.message}</span>
      {d.total === null ? null : <span className="hero-count">{d.total} on the wall so far</span>}
    </p>
  );
}
