'use client';

import { Flex, Typography, theme } from 'antd';

import StarwarsLogo from '@/assets/starwars-logo.svg?react';
import HomeNavigationItem from '@/components/HomeNavigationItem/HomeNavigationItem';
import { navigationItems } from '@/components/NavigationBar/navigation-items';

const Home = () => {
  const {
    token: { marginXXL },
  } = theme.useToken();

  return (
    <Flex justify="center" vertical align="center">
      <StarwarsLogo
        width={400}
        height={242}
        role="img"
        aria-label="Star Wars"
        style={{ height: 'auto' }}
      />
      <Typography.Title level={1} style={{ marginBottom: marginXXL, fontSize: 28 }}>
        Welcome to the Star Wars database
      </Typography.Title>
      <Flex gap="large" style={{ width: '100%' }} wrap="wrap" justify="center">
        {navigationItems.map(({ key, label, icon: Icon }) => (
          <HomeNavigationItem key={key} title={label} href={`/${key}`} icon={<Icon />} />
        ))}
      </Flex>
    </Flex>
  );
};

export default Home;
