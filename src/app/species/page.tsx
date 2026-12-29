import { HydrationBoundary } from '@tanstack/react-query';
import type { Metadata } from 'next';

import { prefetchResourceList } from '@/api/server';
import Species from '@/views/Species/Species';

export const metadata: Metadata = { title: 'Species' };
export const revalidate = 3600;

export default async function SpeciesPage() {
  return (
    <HydrationBoundary state={await prefetchResourceList('species')}>
      <Species />
    </HydrationBoundary>
  );
}
