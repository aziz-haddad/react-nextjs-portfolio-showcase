import { renderHook, waitFor } from '@testing-library/react';
import { HttpResponse, http } from 'msw';
import type { ReactNode } from 'react';

import { server } from '@/mocks/server';
import { createTestQueryClient, TestProviders } from '@/test/test-utils';

import {
  queryKeys,
  remainingPages,
  useRelatedResources,
  useResource,
  useResourceList,
  useResourceNeighbors,
} from './queries';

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

  it.each([
    [undefined, []],
    [0, []],
    [10, []],
    [11, [2]],
    [25, [2, 3]],
  ])('remainingPages(%o) is %o', (count, pages) => {
    expect(remainingPages(count)).toEqual(pages);
  });

  describe('useResourceNeighbors', () => {
    // 12 starships with gaps in their IDs (2, 4, 6, …) spread over two pages.
    const ids = Array.from({ length: 12 }, (_, i) => (i + 1) * 2);
    beforeEach(() => {
      server.use(
        http.get('*/api/starships/', ({ request }) => {
          const page = Number(new URL(request.url).searchParams.get('page'));
          const results = ids
            .slice((page - 1) * 10, page * 10)
            .map((id) => ({ name: `Ship ${id}`, url: `https://swapi.dev/api/starships/${id}/` }));
          return HttpResponse.json({ count: ids.length, next: null, previous: null, results });
        })
      );
    });

    it('finds neighbours in list order across pages, skipping ID gaps', async () => {
      const { result } = renderHook(() => useResourceNeighbors('starships', '20'), { wrapper });

      await waitFor(() => expect(result.current.next).toBeDefined());
      expect(result.current).toEqual({
        previous: { id: '18', label: 'Ship 18' },
        next: { id: '22', label: 'Ship 22' },
      });
    });

    it('has no previous link on the first item and no next link on the last', async () => {
      const first = renderHook(() => useResourceNeighbors('starships', '2'), { wrapper });
      const last = renderHook(() => useResourceNeighbors('starships', '24'), { wrapper });

      await waitFor(() => expect(first.result.current.next?.id).toBe('4'));
      expect(first.result.current.previous).toBeUndefined();
      await waitFor(() => expect(last.result.current.previous?.id).toBe('22'));
      expect(last.result.current.next).toBeUndefined();
    });

    it('uses the title for films', async () => {
      const { result } = renderHook(() => useResourceNeighbors('films', '1'), { wrapper });

      await waitFor(() =>
        expect(result.current.next).toEqual({ id: '2', label: 'The Empire Strikes Back' })
      );
    });

    it('returns nothing when the ID is not in the list', async () => {
      const { result } = renderHook(() => useResourceNeighbors('starships', '999'), { wrapper });

      await new Promise((resolve) => setTimeout(resolve, 50));
      expect(result.current).toEqual({});
    });
  });
});
