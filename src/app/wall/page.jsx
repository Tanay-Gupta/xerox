import WallGalleryClient from '@/components/WallGalleryClient';
import { fetchWallServer } from '@/lib/server-api';

export const revalidate = 60;

export const metadata = {
  title: 'The Wall',
  description:
    'Browse the gallery of 2-bit thermal Polaroids, tiny poems, quotes, and doodles submitted by people from around the world.',
  alternates: { canonical: '/wall' }
};

export default async function WallPage() {
  const wallData = await fetchWallServer(60);
  return <WallGalleryClient variant="full" initialEntries={wallData.entries} initialTotal={wallData.total} />;
}
