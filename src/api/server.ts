import 'server-only';

import { dehydrate, QueryClient } from '@tanstack/react-query';
import { notFound } from 'next/navigation';
import { cache } from 'react';

import { isResourceType, type ResourceType } from '@/types/resource-type';
import { getIdFromUrl } from '@/utilities/string-utilities';

import { fetchList, fetchOne, isNotFoundError } from './fetch-resource';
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
 * IDs of every resource of a type, for `generateStaticParams`. Returns `[]` if SWAPI is unreachable
 * so the build still succeeds; those pages are then rendered on first visit instead.
 */
export const getResourceIds = async (resource: ResourceType): Promise<string[]> => {
  try {
    const firstPage = await fetchList<{ url: string }>(resource, 1);
    const otherPages = await Promise.all(
      remainingPages(firstPage.count).map((page) => fetchList<{ url: string }>(resource, page))
    );
    return [firstPage, ...otherPages].flatMap((page) =>
      page.results.flatMap((item) => getIdFromUrl(item.url) ?? [])
    );
  } catch {
    return [];
  }
};

const SWAPI_RESOURCE_URL = /\/api\/([a-z]+)\/(\d+)\/?$/;

/** Resources a detail links to (e.g. `film.characters`, `person.homeworld`), parsed from its URLs. */
export const getRelatedResources = (data: Record<string, unknown>) =>
  Object.entries(data).flatMap(([key, value]) => {
    if (key === 'url') return [];
    const urls = Array.isArray(value) ? value : [value];
    return urls.flatMap((url) => {
      const [, resource = '', id] =
        (typeof url === 'string' && url.match(SWAPI_RESOURCE_URL)) || [];
      return id && isResourceType(resource) ? [{ resource, id }] : [];
    });
  });

/**
 * Seeds the detail query, the resources it links to and the full list (for previous/next links) on
 * the server, so the page renders complete without client requests. Unknown IDs render the
 * Next.js 404 page; any other failure is left to the client, which retries and shows an error.
 */
export const prefetchResource = async (resource: ResourceType, id: string) => {
  const queryClient = new QueryClient();
  const prefetchRelated = async () => {
    const data = await fetchResourceOnce(resource, id);
    queryClient.setQueryData(resourceQueryOptions(resource, id).queryKey, data);
    await Promise.all(
      getRelatedResources(data).map((related) =>
        queryClient.prefetchQuery(resourceQueryOptions(related.resource, related.id))
      )
    );
  };

  const [detail] = await Promise.allSettled([
    prefetchRelated(),
    prefetchAllListPages(queryClient, resource),
  ]);

  if (detail.status === 'rejected' && isNotFoundError(detail.reason)) notFound();
  return dehydrate(queryClient);
};
