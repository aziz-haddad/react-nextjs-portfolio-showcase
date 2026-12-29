import { keepPreviousData, queryOptions, useQueries, useQuery } from '@tanstack/react-query';

import type { ResourceType } from '@/types/resource-type';
import { getIdFromUrl } from '@/utilities/string-utilities';

import { fetchList, fetchOne } from './fetch-resource';

const STALE_TIME = 5 * 60 * 1000;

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
