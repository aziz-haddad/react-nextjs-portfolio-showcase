import { HydrationBoundary } from '@tanstack/react-query';
import type { Metadata } from 'next';

import { prefetchResourceList } from '@/api/server';
import Films from '@/views/Films/Films';

export const metadata: Metadata = { title: 'Films' };
export const revalidate = 3600;

export default async function FilmsPage() {
  return (
    <HydrationBoundary state={await prefetchResourceList('films')}>
      <Films />
    </HydrationBoundary>
  );
}
