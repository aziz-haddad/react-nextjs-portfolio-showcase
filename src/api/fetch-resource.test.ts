import { HttpResponse, http } from 'msw';

import { server } from '@/mocks/server';

import {
  ApiError,
  createLimiter,
  fetchList,
  fetchOne,
  isNotFoundError,
  withRetry,
} from './fetch-resource';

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

  describe('createLimiter', () => {
    it('never runs more than the given number of tasks at once, and runs them all', async () => {
      const limit = createLimiter(2);
      let running = 0;
      let peak = 0;
      const task = (value: number) =>
        limit(async () => {
          running++;
          peak = Math.max(peak, running);
          await new Promise((resolve) => setTimeout(resolve, 5));
          running--;
          return value;
        });

      const results = await Promise.all([1, 2, 3, 4, 5].map(task));

      expect(results).toEqual([1, 2, 3, 4, 5]);
      expect(peak).toBe(2);
    });

    it('frees the slot when a task fails', async () => {
      const limit = createLimiter(1);

      await expect(limit(() => Promise.reject(new Error('boom')))).rejects.toThrow('boom');
      await expect(limit(() => Promise.resolve('ok'))).resolves.toBe('ok');
    });
  });

  describe('withRetry', () => {
    it.each([
      ['a 502', new ApiError('bad gateway', 502)],
      ['a 429', new ApiError('too many requests', 429)],
      ['a network error', new TypeError('fetch failed')],
    ])('retries %s and returns the eventual result', async (_, error) => {
      const task = vi.fn().mockRejectedValueOnce(error).mockResolvedValue('ok');

      await expect(withRetry(task, 3, 0)).resolves.toBe('ok');
      expect(task).toHaveBeenCalledTimes(2);
    });

    it('does not retry a 404', async () => {
      const task = vi.fn().mockRejectedValue(new ApiError('not found', 404));

      await expect(withRetry(task, 3, 0)).rejects.toMatchObject({ status: 404 });
      expect(task).toHaveBeenCalledOnce();
    });

    it('gives up after the given number of retries', async () => {
      const task = vi.fn().mockRejectedValue(new ApiError('bad gateway', 502));

      await expect(withRetry(task, 2, 0)).rejects.toMatchObject({ status: 502 });
      expect(task).toHaveBeenCalledTimes(3);
    });
  });
});
