import { HydrationBoundary } from '@tanstack/react-query';
import type { Metadata } from 'next';

import { getResourceIds, getResourceTitle, prefetchResource } from '@/api/server';
import PersonDetail from '@/views/People/PersonDetail/PersonDetail';

export const revalidate = 3600;

/** Prerenders every people page at build time; IDs added later render on first visit (ISR). */
export async function generateStaticParams() {
  return (await getResourceIds('people')).map((personId) => ({ personId }));
}

export async function generateMetadata({
  params,
}: PageProps<'/people/[personId]'>): Promise<Metadata> {
  const { personId } = await params;
  return { title: (await getResourceTitle('people', personId, 'name')) ?? 'People' };
}

export default async function PersonDetailPage({ params }: PageProps<'/people/[personId]'>) {
  const { personId } = await params;

  return (
    <HydrationBoundary state={await prefetchResource('people', personId)}>
      <PersonDetail id={personId} />
    </HydrationBoundary>
  );
}
