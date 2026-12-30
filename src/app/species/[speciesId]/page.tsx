import { HydrationBoundary } from '@tanstack/react-query';
import type { Metadata } from 'next';

import { getResourceIds, getResourceTitle, prefetchResource } from '@/api/server';
import SpeciesDetail from '@/views/Species/SpeciesDetail/SpeciesDetail';

export const revalidate = 3600;

/** Prerenders every species page at build time; IDs added later render on first visit (ISR). */
export async function generateStaticParams() {
  return (await getResourceIds('species')).map((speciesId) => ({ speciesId }));
}

export async function generateMetadata({
  params,
}: PageProps<'/species/[speciesId]'>): Promise<Metadata> {
  const { speciesId } = await params;
  return { title: (await getResourceTitle('species', speciesId, 'name')) ?? 'Species' };
}

export default async function SpeciesDetailPage({ params }: PageProps<'/species/[speciesId]'>) {
  const { speciesId } = await params;

  return (
    <HydrationBoundary state={await prefetchResource('species', speciesId)}>
      <SpeciesDetail id={speciesId} />
    </HydrationBoundary>
  );
}
