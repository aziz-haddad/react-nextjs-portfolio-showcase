import { HydrationBoundary } from '@tanstack/react-query';
import type { Metadata } from 'next';

import { getResourceIds, getResourceTitle, prefetchResource } from '@/api/server';
import VehicleDetail from '@/views/Vehicles/VehicleDetail/VehicleDetail';

export const revalidate = 3600;

/** Prerenders every vehicles page at build time; IDs added later render on first visit (ISR). */
export async function generateStaticParams() {
  return (await getResourceIds('vehicles')).map((vehicleId) => ({ vehicleId }));
}

export async function generateMetadata({
  params,
}: PageProps<'/vehicles/[vehicleId]'>): Promise<Metadata> {
  const { vehicleId } = await params;
  return { title: (await getResourceTitle('vehicles', vehicleId, 'name')) ?? 'Vehicles' };
}

export default async function VehicleDetailPage({ params }: PageProps<'/vehicles/[vehicleId]'>) {
  const { vehicleId } = await params;

  return (
    <HydrationBoundary state={await prefetchResource('vehicles', vehicleId)}>
      <VehicleDetail id={vehicleId} />
    </HydrationBoundary>
  );
}
