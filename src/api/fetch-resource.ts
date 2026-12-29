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

const request = async <T>(path: string, resource: ResourceType): Promise<T> => {
  const res = await fetch(`${API_BASE_URL}${path}`);
  if (!res.ok) throw new ApiError(`Failed to fetch ${resource}`, res.status);
  return res.json() as Promise<T>;
};

export const fetchList = <T>(resource: ResourceType, page = 1): Promise<PaginatedResponse<T>> =>
  request<PaginatedResponse<T>>(`/${resource}/?page=${page}`, resource);

export const fetchOne = <T>(resource: ResourceType, id?: string): Promise<T> => {
  if (!id) return Promise.reject(new Error('ID is required'));
  return request<T>(`/${resource}/${id}/`, resource);
};
