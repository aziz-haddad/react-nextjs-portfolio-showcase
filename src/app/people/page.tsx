import { HydrationBoundary } from '@tanstack/react-query';
import type { Metadata } from 'next';

import { prefetchResourceList } from '@/api/server';
import People from '@/views/People/People';

export const metadata: Metadata = { title: 'People' };
export const revalidate = 3600;

export default async function PeoplePage() {
  return (
    <HydrationBoundary state={await prefetchResourceList('people')}>
      <People />
    </HydrationBoundary>
  );
}
