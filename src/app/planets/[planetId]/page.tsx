import { HydrationBoundary } from '@tanstack/react-query';
import type { Metadata } from 'next';

import { getResourceIds, getResourceTitle, prefetchResource } from '@/api/server';
import PlanetDetail from '@/views/Planets/PlanetDetail/PlanetDetail';

export const revalidate = 3600;

/** Prerenders every planets page at build time; IDs added later render on first visit (ISR). */
export async function generateStaticParams() {
  return (await getResourceIds('planets')).map((planetId) => ({ planetId }));
}

export async function generateMetadata({
  params,
}: PageProps<'/planets/[planetId]'>): Promise<Metadata> {
  const { planetId } = await params;
  return { title: (await getResourceTitle('planets', planetId, 'name')) ?? 'Planets' };
}

export default async function PlanetDetailPage({ params }: PageProps<'/planets/[planetId]'>) {
  const { planetId } = await params;

  return (
    <HydrationBoundary state={await prefetchResource('planets', planetId)}>
      <PlanetDetail id={planetId} />
    </HydrationBoundary>
  );
}
