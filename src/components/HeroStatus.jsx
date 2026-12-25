'use client';

import { describeStatus, useStudioStatus } from '@/lib/studio-status';

/** One quiet line, only when there's something worth knowing. */
export default function HeroStatus() {
  const d = describeStatus(useStudioStatus());
  return <p className="hero-status" aria-live="polite"><i className={d.dotClass} aria-hidden="true" />{d.message}</p>;
}
