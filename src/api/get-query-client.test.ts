import { getQueryClient } from './get-query-client';

describe('getQueryClient', () => {
  it('reuses one client in the browser', () => {
    expect(getQueryClient()).toBe(getQueryClient());
  });

  it('uses a non-zero staleTime so hydrated data is not refetched immediately', () => {
    expect(getQueryClient().getDefaultOptions().queries?.staleTime).toBeGreaterThan(0);
  });
});
