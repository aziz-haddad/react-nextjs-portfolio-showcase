import 'server-only';

import { dehydrate, QueryClient } from '@tanstack/react-query';
import { notFound } from 'next/navigation';
import { cache } from 'react';

import type { ResourceType } from '@/types/resource-type';

import { fetchOne, isNotFoundError } from './fetch-resource';
import { remainingPages, resourceListQueryOptions, resourceQueryOptions } from './queries';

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

/** Prefetches every page of a list (used for previous/next links). Failures are skipped. */
const prefetchAllListPages = async (queryClient: QueryClient, resource: ResourceType) => {
  const firstPage = await queryClient
    .fetchQuery(resourceListQueryOptions(resource, 1))
    .catch(() => undefined);
  await Promise.all(
    remainingPages(firstPage?.count).map((page) =>
      queryClient.prefetchQuery(resourceListQueryOptions(resource, page))
    )
  );
};

/**
 * Seeds the detail query and the full list (for previous/next links) on the server. Unknown IDs
 * render the Next.js 404 page; any other failure is left to the client, which retries and shows
 * an error state.
 */
export const prefetchResource = async (resource: ResourceType, id: string) => {
  const queryClient = new QueryClient();
  const [detail] = await Promise.allSettled([
    fetchResourceOnce(resource, id),
    prefetchAllListPages(queryClient, resource),
  ]);

  if (detail.status === 'fulfilled') {
    queryClient.setQueryData(resourceQueryOptions(resource, id).queryKey, detail.value);
  } else if (isNotFoundError(detail.reason)) {
    notFound();
  }
  return dehydrate(queryClient);
};
