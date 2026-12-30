import { keepPreviousData, queryOptions, useQueries, useQuery } from '@tanstack/react-query';

import type { PaginatedResponse } from '@/types/paginated-response';
import type { ResourceType } from '@/types/resource-type';
import { getIdFromUrl } from '@/utilities/string-utilities';

import { fetchList, fetchOne } from './fetch-resource';

/**
 * SWAPI is a frozen dataset. Pages are cached for up to an hour, so a finite staleTime would make
 * the browser refetch everything the server already rendered as soon as it hydrates.
 */
const STALE_TIME = Number.POSITIVE_INFINITY;

/** SWAPI pages are fixed at 10 items. */
export const PAGE_SIZE = 10;

/** Page numbers after the first for a list of `count` items, e.g. `25` → `[2, 3]`. */
export const remainingPages = (count = 0) =>
  Array.from({ length: Math.max(Math.ceil(count / PAGE_SIZE) - 1, 0) }, (_, i) => i + 2);

/** Centralised query keys so server prefetching and client hooks always hit the same cache entry. */
export const queryKeys = {
  list: (resource: ResourceType, page: number) => [resource, 'list', page] as const,
  detail: (resource: ResourceType, id?: string) => [resource, 'detail', id] as const,
};

export const resourceListQueryOptions = <T>(resource: ResourceType, page = 1) =>
  queryOptions({
    queryKey: queryKeys.list(resource, page),
    queryFn: () => fetchList<T>(resource, page),
    staleTime: STALE_TIME,
  });

export const resourceQueryOptions = <T>(resource: ResourceType, id?: string) =>
  queryOptions({
    queryKey: queryKeys.detail(resource, id),
    queryFn: () => fetchOne<T>(resource, id),
    enabled: !!id,
    staleTime: STALE_TIME,
  });

/** Keeps the previous page on screen while the next one loads, so the table doesn't flash empty. */
export const useResourceList = <T>(resource: ResourceType, page = 1) =>
  useQuery({ ...resourceListQueryOptions<T>(resource, page), placeholderData: keepPreviousData });

export const useResource = <T>(resource: ResourceType, id?: string) =>
  useQuery(resourceQueryOptions<T>(resource, id));

/** Resolves a list of SWAPI resource URLs (e.g. `film.characters`) into parallel queries. */
export const useRelatedResources = <T>(resource: ResourceType, urls: string[] = []) =>
  useQueries({
    queries: urls.map((url) => resourceQueryOptions<T>(resource, getIdFromUrl(url))),
  });

interface ListItem {
  url: string;
  name?: string;
  title?: string;
}

export interface Neighbor {
  id: string;
  label: string;
}

const toNeighbor = (item: ListItem | undefined): Neighbor | undefined => {
  const id = getIdFromUrl(item?.url);
  return item && id ? { id, label: item.name ?? item.title ?? id } : undefined;
};

/** Flattens every page once all have loaded; `undefined` while any is pending or failed. */
const combinePages = (results: { data?: PaginatedResponse<ListItem> }[]) =>
  results.every((result) => result.data)
    ? results.flatMap((result) => result.data?.results ?? [])
    : undefined;

/**
 * Previous and next resource in API order. SWAPI IDs have gaps, so neighbours come from the list
 * (the same queries the tables use) rather than `id ± 1`.
 */
export const useResourceNeighbors = (
  resource: ResourceType,
  id: string
): { previous?: Neighbor; next?: Neighbor } => {
  const { data: firstPage } = useQuery(resourceListQueryOptions<ListItem>(resource, 1));
  const otherItems = useQueries({
    queries: remainingPages(firstPage?.count).map((page) =>
      resourceListQueryOptions<ListItem>(resource, page)
    ),
    combine: combinePages,
  });

  if (!firstPage || !otherItems) return {};

  const items = [...firstPage.results, ...otherItems];
  const index = items.findIndex((item) => getIdFromUrl(item.url) === id);
  if (index === -1) return {};

  return { previous: toNeighbor(items[index - 1]), next: toNeighbor(items[index + 1]) };
};
