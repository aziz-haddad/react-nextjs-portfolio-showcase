import type { PaginatedResponse } from '@/types/paginated-response';
import type { ResourceType } from '@/types/resource-type';

export const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? 'https://swapi.py4e.com/api';

export class ApiError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export const isNotFoundError = (error: unknown): boolean =>
  error instanceof ApiError && error.status === 404;

/**
 * Runs at most `max` tasks at once; the rest wait in FIFO order. A finished task hands its slot
 * straight to the next waiter, so the limit holds even when new tasks arrive in between.
 */
export const createLimiter = (max: number) => {
  let active = 0;
  const waiting: (() => void)[] = [];

  return async <R>(task: () => Promise<R>): Promise<R> => {
    if (active < max) active++;
    else await new Promise<void>((resolve) => waiting.push(resolve));
    try {
      return await task();
    } finally {
      const next = waiting.shift();
      if (next) next();
      else active--;
    }
  };
};

const isRetryable = (error: unknown) =>
  !(error instanceof ApiError) || error.status === 429 || error.status >= 500;

/** Retries network errors, 429 and 5xx with exponential backoff; 4xx (e.g. 404) fail at once. */
export const withRetry = async <R>(
  task: () => Promise<R>,
  retries = 3,
  delayMs = 300
): Promise<R> => {
  for (let attempt = 0; ; attempt++) {
    try {
      return await task();
    } catch (error) {
      if (attempt >= retries || !isRetryable(error)) throw error;
      await new Promise((resolve) => setTimeout(resolve, delayMs * 2 ** attempt));
    }
  }
};

/**
 * SWAPI data never changes, so on the server responses go into Next's data cache for an hour and
 * are shared by every page render (and every page built at build time). Browsers ignore `next`.
 */
const SERVER_CACHE_SECONDS = 3600;

/**
 * SWAPI answers bursts of parallel requests with 502s, and the build prerenders every page at once.
 * On the server, requests are therefore throttled and retried. In the browser, TanStack Query
 * already retries and requests are few, so they go straight through.
 */
const serverLimit = createLimiter(6);

const fetchJson = async <T>(path: string, resource: ResourceType): Promise<T> => {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    next: { revalidate: SERVER_CACHE_SECONDS },
  });
  if (!res.ok) throw new ApiError(`Failed to fetch ${resource}`, res.status);
  return res.json() as Promise<T>;
};

const request = <T>(path: string, resource: ResourceType): Promise<T> =>
  typeof window === 'undefined'
    ? withRetry(() => serverLimit(() => fetchJson<T>(path, resource)))
    : fetchJson<T>(path, resource);

export const fetchList = <T>(resource: ResourceType, page = 1): Promise<PaginatedResponse<T>> =>
  request<PaginatedResponse<T>>(`/${resource}/?page=${page}`, resource);

export const fetchOne = <T>(resource: ResourceType, id?: string): Promise<T> => {
  if (!id) return Promise.reject(new Error('ID is required'));
  return request<T>(`/${resource}/${id}/`, resource);
};
