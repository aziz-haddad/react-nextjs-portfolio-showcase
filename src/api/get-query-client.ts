import { isServer, QueryClient } from '@tanstack/react-query';

const makeQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: {
        // With SSR we usually want a staleTime above 0 to avoid refetching immediately on the client.
        staleTime: 60 * 1000,
      },
    },
  });

let browserQueryClient: QueryClient | undefined;

/**
 * Server: a new client per request (never share data between users).
 * Browser: a singleton, so React suspending during the initial render doesn't throw the cache away.
 */
export const getQueryClient = () => {
  if (isServer) return makeQueryClient();
  browserQueryClient ??= makeQueryClient();
  return browserQueryClient;
};
