import { HydrationBoundary } from '@tanstack/react-query';
import type { Metadata } from 'next';

import { getResourceIds, getResourceTitle, prefetchResource } from '@/api/server';
import FilmDetail from '@/views/Films/FilmDetail/FilmDetail';

export const revalidate = 3600;

/** Prerenders every films page at build time; IDs added later render on first visit (ISR). */
export async function generateStaticParams() {
  return (await getResourceIds('films')).map((filmId) => ({ filmId }));
}

export async function generateMetadata({
  params,
}: PageProps<'/films/[filmId]'>): Promise<Metadata> {
  const { filmId } = await params;
  return { title: (await getResourceTitle('films', filmId, 'title')) ?? 'Films' };
}

export default async function FilmDetailPage({ params }: PageProps<'/films/[filmId]'>) {
  const { filmId } = await params;

  return (
    <HydrationBoundary state={await prefetchResource('films', filmId)}>
      <FilmDetail id={filmId} />
    </HydrationBoundary>
  );
}
