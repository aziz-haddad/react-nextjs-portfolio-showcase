import { HydrationBoundary } from '@tanstack/react-query';
import type { Metadata } from 'next';

import { prefetchResourceList } from '@/api/server';
import Vehicles from '@/views/Vehicles/Vehicles';

export const metadata: Metadata = { title: 'Vehicles' };
export const revalidate = 3600;

export default async function VehiclesPage() {
  return (
    <HydrationBoundary state={await prefetchResourceList('vehicles')}>
      <Vehicles />
    </HydrationBoundary>
  );
}
