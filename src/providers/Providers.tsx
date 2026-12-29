'use client';

import { QueryClientProvider } from '@tanstack/react-query';
import { App, ConfigProvider } from 'antd';
import type { ReactNode } from 'react';

import { getQueryClient } from '@/api/get-query-client';
import { starwarsTheme } from '@/theme/starwarsTheme';

export const Providers = ({ children }: { children: ReactNode }) => {
  const queryClient = getQueryClient();

  return (
    <QueryClientProvider client={queryClient}>
      <ConfigProvider theme={starwarsTheme}>
        <App>{children}</App>
      </ConfigProvider>
    </QueryClientProvider>
  );
};
