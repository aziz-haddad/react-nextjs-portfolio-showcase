import { HttpResponse, http } from 'msw';
import { notFound } from 'next/navigation';

import { server } from '@/mocks/server';

import { queryKeys } from './queries';
import {
  getRelatedResources,
  getResourceIds,
  getResourceTitle,
  prefetchResource,
  prefetchResourceList,
} from './server';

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

    it('dehydrates the resources the detail links to, so they render without client requests', async () => {
      const state = await prefetchResource('people', '1');

      expect(keysOf(state)).toEqual(
        expect.arrayContaining([
          queryKeys.detail('planets', '1'),
          queryKeys.detail('films', '1'),
          queryKeys.detail('starships', '12'),
        ])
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

      expect(keysOf(state)).toContainEqual(queryKeys.detail('planets', '1'));
      expect(keysOf(state)).not.toContainEqual(queryKeys.list('planets', 1));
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

  describe('getResourceIds', () => {
    it('collects the IDs of every page in list order', async () => {
      server.use(
        http.get('*/api/starships/', ({ request }) => {
          const page = Number(new URL(request.url).searchParams.get('page'));
          const ids = page === 1 ? Array.from({ length: 10 }, (_, i) => i + 1) : [15, 17];
          const results = ids.map((id) => ({ url: `https://swapi.dev/api/starships/${id}/` }));
          return HttpResponse.json({ count: 12, next: null, previous: null, results });
        })
      );

      const ids = await getResourceIds('starships');

      expect(ids).toHaveLength(12);
      expect(ids.slice(-3)).toEqual(['10', '15', '17']);
    });

    it('returns no IDs when the API is down, so the build falls back to on-demand rendering', async () => {
      server.use(http.get('*/api/films/', () => new HttpResponse(null, { status: 500 })));

      await expect(getResourceIds('films')).resolves.toEqual([]);
    });
  });

  describe('getRelatedResources', () => {
    it('parses linked SWAPI URLs from single and list fields, ignoring the own URL', () => {
      expect(
        getRelatedResources({
          name: 'Luke Skywalker',
          homeworld: 'https://swapi.py4e.com/api/planets/1/',
          films: ['https://swapi.py4e.com/api/films/1/', 'https://swapi.py4e.com/api/films/2/'],
          vehicles: [],
          height: '172',
          url: 'https://swapi.py4e.com/api/people/1/',
        })
      ).toEqual([
        { resource: 'planets', id: '1' },
        { resource: 'films', id: '1' },
        { resource: 'films', id: '2' },
      ]);
    });

    it('skips null and non-SWAPI values', () => {
      expect(
        getRelatedResources({ homeworld: null, link: 'https://example.com/api/unknown/1/' })
      ).toEqual([]);
    });
  });
});
