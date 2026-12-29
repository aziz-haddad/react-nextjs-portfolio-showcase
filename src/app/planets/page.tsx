import { HydrationBoundary } from '@tanstack/react-query';
import type { Metadata } from 'next';

import { prefetchResourceList } from '@/api/server';
import Planets from '@/views/Planets/Planets';

export const metadata: Metadata = { title: 'Planets' };
export const revalidate = 3600;

export default async function PlanetsPage() {
  return (
    <HydrationBoundary state={await prefetchResourceList('planets')}>
      <Planets />
    </HydrationBoundary>
  );
}
