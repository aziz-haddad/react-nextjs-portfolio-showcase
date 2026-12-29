import { HydrationBoundary } from '@tanstack/react-query';
import type { Metadata } from 'next';

import { prefetchResourceList } from '@/api/server';
import Starships from '@/views/Starships/Starships';

export const metadata: Metadata = { title: 'Starships' };
export const revalidate = 3600;

export default async function StarshipsPage() {
  return (
    <HydrationBoundary state={await prefetchResourceList('starships')}>
      <Starships />
    </HydrationBoundary>
  );
}
