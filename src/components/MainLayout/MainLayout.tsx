'use client';

import { Grid, Layout } from 'antd';
import type { ReactNode } from 'react';

import NavigationBar from '@/components/NavigationBar/NavigationBar';

const MainLayout = ({ children }: { children: ReactNode }) => {
  const screens = Grid.useBreakpoint();

  return (
    <Layout hasSider style={{ minHeight: '100dvh' }}>
      <NavigationBar />
      {/* minWidth: 0 lets wide tables scroll inside the content instead of stretching the page. */}
      <Layout style={{ minWidth: 0 }}>
        {/* Layout.Content renders the <main> landmark. */}
        <Layout.Content style={{ padding: screens.md ? 40 : 16 }}>{children}</Layout.Content>
      </Layout>
    </Layout>
  );
};

export default MainLayout;
