import 'server-only';

import { dehydrate, QueryClient } from '@tanstack/react-query';
import { notFound } from 'next/navigation';
import { cache } from 'react';

import type { ResourceType } from '@/types/resource-type';

import { fetchOne, isNotFoundError } from './fetch-resource';
import { resourceListQueryOptions, resourceQueryOptions } from './queries';

/**
 * Request-scoped fetch, deduplicated with React `cache` so `generateMetadata` and the page
 * share a single network request.
 */
const fetchResourceOnce = cache((resource: ResourceType, id: string) =>
  fetchOne<Record<string, unknown>>(resource, id)
);

/** Reads a display field (e.g. `name`/`title`) for page metadata, or `undefined` if unavailable. */
export const getResourceTitle = async (
  resource: ResourceType,
  id: string,
  field: 'name' | 'title' = 'name'
): Promise<string | undefined> => {
  try {
    const data = await fetchResourceOnce(resource, id);
    return typeof data[field] === 'string' ? data[field] : undefined;
  } catch {
    return undefined;
  }
};

/** Prefetches page 1 of a list on the server and returns the dehydrated cache for `HydrationBoundary`. */
export const prefetchResourceList = async (resource: ResourceType) => {
  const queryClient = new QueryClient();
  // prefetchQuery never throws: on failure the client simply fetches again.
  await queryClient.prefetchQuery(resourceListQueryOptions(resource, 1));
  return dehydrate(queryClient);
};

/**
 * Seeds the detail query on the server. Unknown IDs render the Next.js 404 page; any other failure
 * is left to the client, which retries and shows an error state.
 */
export const prefetchResource = async (resource: ResourceType, id: string) => {
  const queryClient = new QueryClient();
  try {
    const data = await fetchResourceOnce(resource, id);
    queryClient.setQueryData(resourceQueryOptions(resource, id).queryKey, data);
  } catch (error) {
    if (isNotFoundError(error)) notFound();
  }
  return dehydrate(queryClient);
};
