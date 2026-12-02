'use client';

import { describeStatus, useStudioStatus } from '@/lib/studio-status';

export default function FooterPrintCount() {
  const d = describeStatus(useStudioStatus());
  return <strong id="footerPrintCount">{d.total === null ? '…' : d.total}</strong>;
}
