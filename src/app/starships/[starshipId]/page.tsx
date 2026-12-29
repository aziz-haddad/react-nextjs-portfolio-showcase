import { HydrationBoundary } from '@tanstack/react-query';
import type { Metadata } from 'next';

import { getResourceTitle, prefetchResource } from '@/api/server';
import StarshipDetail from '@/views/Starships/StarshipDetail/StarshipDetail';

export const revalidate = 3600;

export async function generateMetadata({
  params,
}: PageProps<'/starships/[starshipId]'>): Promise<Metadata> {
  const { starshipId } = await params;
  return { title: (await getResourceTitle('starships', starshipId, 'name')) ?? 'Starships' };
}

export default async function StarshipDetailPage({ params }: PageProps<'/starships/[starshipId]'>) {
  const { starshipId } = await params;

  return (
    <HydrationBoundary state={await prefetchResource('starships', starshipId)}>
      <StarshipDetail id={starshipId} />
    </HydrationBoundary>
  );
}
