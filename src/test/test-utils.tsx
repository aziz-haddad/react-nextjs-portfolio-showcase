import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { type RenderOptions, render } from '@testing-library/react';
import { ConfigProvider } from 'antd';
import type { ReactElement, ReactNode } from 'react';

export const createTestQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: { retry: false, gcTime: 0 },
    },
  });

export const TestProviders = ({
  children,
  queryClient = createTestQueryClient(),
}: {
  children: ReactNode;
  queryClient?: QueryClient;
}) => (
  <QueryClientProvider client={queryClient}>
    <ConfigProvider>{children}</ConfigProvider>
  </QueryClientProvider>
);

/** Renders a component inside the app providers with a fresh, non-retrying QueryClient. */
export const renderWithProviders = (
  ui: ReactElement,
  { queryClient, ...options }: RenderOptions & { queryClient?: QueryClient } = {}
) =>
  render(ui, {
    wrapper: ({ children }) => <TestProviders queryClient={queryClient}>{children}</TestProviders>,
    ...options,
  });

export * from '@testing-library/react';
