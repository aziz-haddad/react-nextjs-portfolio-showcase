'use client';

import Icon from '@ant-design/icons';
import { Flex, Layout, Menu, theme } from 'antd';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';

import StarwarsLogo from '@/assets/starwars-logo.svg?react';

import { navigationItems } from './navigation-items';

const NavigationBar = () => {
  const {
    token: { colorBorder, paddingMD },
  } = theme.useToken();
  const [collapsed, setCollapsed] = useState(false);
  const pathname = usePathname();
  const activeSection = pathname.split('/')[1] ?? '';

  return (
    <Layout.Sider
      collapsible
      collapsed={collapsed}
      breakpoint="md"
      onBreakpoint={setCollapsed}
      onCollapse={setCollapsed}
      style={{ paddingTop: paddingMD, borderRight: `1px solid ${colorBorder}` }}
    >
      <nav aria-label="Main navigation">
        <Flex justify="center">
          <Link href="/" aria-label="Home">
            <StarwarsLogo height={60} width={collapsed ? 60 : 200} aria-hidden />
          </Link>
        </Flex>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[activeSection]}
          items={navigationItems.map(({ key, label, icon }) => ({
            key,
            icon: <Icon component={icon} />,
            label: <Link href={`/${key}`}>{label}</Link>,
          }))}
        />
      </nav>
    </Layout.Sider>
  );
};

export default NavigationBar;
