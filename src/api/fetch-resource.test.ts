import { HttpResponse, http } from 'msw';

import { server } from '@/mocks/server';

import { ApiError, fetchList, fetchOne, isNotFoundError } from './fetch-resource';

describe('fetch-resource', () => {
  describe('fetchList', () => {
    it('returns a paginated response', async () => {
      const data = await fetchList<{ name: string }>('planets');

      expect(data.count).toBe(2);
      expect(data.results.map((p) => p.name)).toEqual(['Tatooine', 'Hoth']);
    });

    it('requests the given page', async () => {
      let requestedPage: string | null = null;
      server.use(
        http.get('*/api/films/', ({ request }) => {
          requestedPage = new URL(request.url).searchParams.get('page');
          return HttpResponse.json({ count: 0, next: null, previous: null, results: [] });
        })
      );

      await fetchList('films', 3);

      expect(requestedPage).toBe('3');
    });

    it('throws an ApiError carrying the HTTP status', async () => {
      server.use(http.get('*/api/films/', () => new HttpResponse(null, { status: 503 })));

      await expect(fetchList('films')).rejects.toMatchObject({
        name: 'ApiError',
        status: 503,
        message: 'Failed to fetch films',
      });
    });
  });

  describe('fetchOne', () => {
    it('returns a single resource', async () => {
      await expect(fetchOne('people', '1')).resolves.toMatchObject({ name: 'Luke Skywalker' });
    });

    it('rejects without an id and does not hit the network', async () => {
      const spy = vi.spyOn(globalThis, 'fetch');

      await expect(fetchOne('people')).rejects.toThrow('ID is required');
      expect(spy).not.toHaveBeenCalled();

      spy.mockRestore();
    });

    it('rejects with a 404 ApiError for unknown ids', async () => {
      const error = await fetchOne('people', '999').catch((e: unknown) => e);

      expect(error).toBeInstanceOf(ApiError);
      expect(isNotFoundError(error)).toBe(true);
    });
  });

  describe('isNotFoundError', () => {
    it.each([
      [new ApiError('x', 404), true],
      [new ApiError('x', 500), false],
      [new Error('x'), false],
      ['404', false],
    ])('%o → %s', (error, expected) => {
      expect(isNotFoundError(error)).toBe(expected);
    });
  });
});
