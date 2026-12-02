import { Suspense } from 'react';
import StudioClient from '@/components/StudioClient';

export const metadata = {
  title: 'Make a Print',
  description:
    'Create a 2-bit (4-shade) thermal print from a photo, tiny poem, quote, doodle, or creative template and send it to Pawprint Club.',
  alternates: { canonical: '/studio' }
};

export default function StudioPage() {
  return (
    <Suspense fallback={<div className="studio-wrap"><div className="container">Loading thermal studio…</div></div>}>
      <StudioClient />
    </Suspense>
  );
}
