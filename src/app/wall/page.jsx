import WallGalleryClient from '@/components/WallGalleryClient';
import { fetchWallServer } from '@/lib/server-api';

export const revalidate = 60;

export const metadata = {
  title: 'The wall',
  description: 'Photos, doodles, tiny poems and stray thoughts people have sent to my wall, printed by a small cat printer.',
  alternates: { canonical: '/wall' }
};

export default async function WallPage() {
  const wallData = await fetchWallServer(60);
  return <WallGalleryClient initialEntries={wallData.entries} initialTotal={wallData.total} />;
}
