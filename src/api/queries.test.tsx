import { renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';

import { createTestQueryClient, TestProviders } from '@/test/test-utils';

import { queryKeys, useRelatedResources, useResource, useResourceList } from './queries';

const wrapper = ({ children }: { children: ReactNode }) => (
  <TestProviders queryClient={createTestQueryClient()}>{children}</TestProviders>
);

describe('queries', () => {
  it('builds distinct keys for lists and details', () => {
    expect(queryKeys.list('films', 1)).toEqual(['films', 'list', 1]);
    expect(queryKeys.detail('films', '1')).toEqual(['films', 'detail', '1']);
  });

  it('useResource fetches a single resource', async () => {
    const { result } = renderHook(() => useResource<{ name: string }>('planets', '1'), { wrapper });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data?.name).toBe('Tatooine');
  });

  it('useResource stays idle without an id', () => {
    const { result } = renderHook(() => useResource('planets', undefined), { wrapper });

    expect(result.current.fetchStatus).toBe('idle');
  });

  it('useResourceList fetches a page', async () => {
    const { result } = renderHook(() => useResourceList<{ name: string }>('species'), { wrapper });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data?.results).toHaveLength(2);
  });

  it('useRelatedResources resolves URLs into parallel queries', async () => {
    const urls = ['https://swapi.dev/api/people/1/', 'https://swapi.dev/api/people/2/'];
    const { result } = renderHook(() => useRelatedResources<{ name: string }>('people', urls), {
      wrapper,
    });

    await waitFor(() => expect(result.current.every((q) => q.isSuccess)).toBe(true));
    expect(result.current.map((q) => q.data?.name)).toEqual(['Luke Skywalker', 'Darth Vader']);
  });
});
