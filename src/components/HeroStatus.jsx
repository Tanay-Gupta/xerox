'use client';

import { describeStatus, useStudioStatus } from '@/lib/studio-status';

export default function HeroStatus() {
  const d = describeStatus(useStudioStatus());
  return (
    <div className="hero-meta-strip">
      <span className={d.dotClass} id="heroStatusDot" aria-hidden="true"></span>
      <span id="heroStatusMessage" aria-live="polite">{d.message}</span>
      <span aria-hidden="true">·</span>
      <span className="mono" id="heroPrintCount">{d.total === null ? '…' : d.total} prints on the wall</span>
    </div>
  );
}
