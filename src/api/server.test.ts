import { HttpResponse, http } from 'msw';
import { notFound } from 'next/navigation';

import { server } from '@/mocks/server';

import { queryKeys } from './queries';
import { getResourceTitle, prefetchResource, prefetchResourceList } from './server';

vi.mock('server-only', () => ({}));

const keysOf = (state: Awaited<ReturnType<typeof prefetchResource>>) =>
  state.queries.map((q) => q.queryKey);

describe('server data helpers', () => {
  afterEach(() => {
    vi.mocked(notFound).mockClear();
  });

  describe('prefetchResource', () => {
    it('dehydrates the detail query under the shared query key', async () => {
      const state = await prefetchResource('films', '1');
      const detail = state.queries.find(
        (q) => JSON.stringify(q.queryKey) === JSON.stringify(queryKeys.detail('films', '1'))
      );

      expect(detail?.state.data).toMatchObject({ title: 'A New Hope' });
    });

    it('dehydrates every list page for the previous/next links', async () => {
      server.use(
        http.get('*/api/films/', ({ request }) => {
          const page = Number(new URL(request.url).searchParams.get('page'));
          return HttpResponse.json({ count: 25, next: null, previous: null, results: [], page });
        })
      );

      const state = await prefetchResource('films', '1');

      expect(keysOf(state)).toEqual(
        expect.arrayContaining([1, 2, 3].map((page) => queryKeys.list('films', page)))
      );
    });

    it('calls notFound() for unknown ids', async () => {
      await prefetchResource('films', '999');

      expect(notFound).toHaveBeenCalledOnce();
    });

    it('leaves other failures to the client', async () => {
      server.use(http.get('*/api/planets/:id/', () => new HttpResponse(null, { status: 500 })));

      const state = await prefetchResource('planets', '1');

      expect(keysOf(state)).not.toContainEqual(queryKeys.detail('planets', '1'));
      expect(notFound).not.toHaveBeenCalled();
    });

    it('still renders the detail when the list cannot be loaded', async () => {
      server.use(http.get('*/api/planets/', () => new HttpResponse(null, { status: 500 })));

      const state = await prefetchResource('planets', '1');

      expect(keysOf(state)).toEqual([queryKeys.detail('planets', '1')]);
    });
  });

  describe('prefetchResourceList', () => {
    it('dehydrates page 1 of the list', async () => {
      const state = await prefetchResourceList('vehicles');

      expect(keysOf(state)).toEqual([queryKeys.list('vehicles', 1)]);
    });

    it('does not throw when the API is down', async () => {
      server.use(http.get('*/api/vehicles/', () => new HttpResponse(null, { status: 500 })));

      await expect(prefetchResourceList('vehicles')).resolves.toBeDefined();
    });
  });

  describe('getResourceTitle', () => {
    it('returns the requested field', async () => {
      await expect(getResourceTitle('films', '2', 'title')).resolves.toBe(
        'The Empire Strikes Back'
      );
      await expect(getResourceTitle('people', '1')).resolves.toBe('Luke Skywalker');
    });

    it('returns undefined when the resource cannot be loaded', async () => {
      await expect(getResourceTitle('people', '999')).resolves.toBeUndefined();
    });
  });
});
