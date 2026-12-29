import type { PaginatedResponse } from '@/types/paginated-response';
import type { ResourceType } from '@/types/resource-type';
import { getIdFromUrl } from '@/utilities/string-utilities';

import { films } from './data/films';
import { people } from './data/people';
import { planets } from './data/planets';
import { species } from './data/species';
import { starships } from './data/starships';
import { vehicles } from './data/vehicles';

/** In-memory fixture database shared by the MSW handlers (unit tests) and the E2E mock API. */
export const db: Record<ResourceType, { url: string }[]> = {
  films,
  people,
  planets,
  species,
  starships,
  vehicles,
};

export const isResourceType = (value: string): value is ResourceType => value in db;

export const findOne = (resource: ResourceType, id: string) =>
  db[resource].find((item) => getIdFromUrl(item.url) === id);

export const findPage = (
  resource: ResourceType,
  page = 1,
  pageSize = 10
): PaginatedResponse<unknown> => {
  const items = db[resource];
  const start = (page - 1) * pageSize;
  return {
    count: items.length,
    next: start + pageSize < items.length ? `?page=${page + 1}` : null,
    previous: page > 1 ? `?page=${page - 1}` : null,
    results: items.slice(start, start + pageSize),
  };
};
