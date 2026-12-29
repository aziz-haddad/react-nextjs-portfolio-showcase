'use client';

import { Flex, Typography } from 'antd';
import Link from 'next/link';

import StarwarsLogo from '@/assets/starwars-logo.svg?react';

const NotFound = () => (
  <Flex justify="center" vertical align="center" style={{ height: '100%' }}>
    <StarwarsLogo
      width={400}
      height={242}
      role="img"
      aria-label="Star Wars"
      style={{ height: 'auto' }}
    />
    <Typography.Title level={1} style={{ fontSize: 24, textAlign: 'center' }}>
      These aren&apos;t the droids you&apos;re looking for.
    </Typography.Title>
    <Typography.Text>
      Could not find the page you are looking for, go back to the <Link href="/">Home page</Link>.
    </Typography.Text>
  </Flex>
);

export default NotFound;
