import { Suspense } from 'react';
import StudioClient from '@/components/StudioClient';

export const metadata = {
  title: 'Make a print',
  description:
    'Turn a photo, a doodle, a poem or a few words into a little print, then send it to my wall.',
  alternates: { canonical: '/studio' }
};

export default function StudioPage() {
  return (
    <Suspense fallback={<div className="studio-wrap"><p className="container">Getting the paper ready…</p></div>}>
      <StudioClient />
    </Suspense>
  );
}
