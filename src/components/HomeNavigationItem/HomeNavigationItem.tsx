import { Flex } from 'antd';
import Link from 'next/link';
import type { ReactNode } from 'react';

import styles from './HomeNavigationItem.module.css';

interface HomeNavigationItemProps {
  title: string;
  href: string;
  icon: ReactNode;
}

const HomeNavigationItem = ({ title, href, icon }: HomeNavigationItemProps) => (
  <Link href={href} className={styles.link}>
    <Flex vertical align="center" className={styles.container}>
      <div className={styles.iconWrapper} aria-hidden>
        {icon}
      </div>
      <span className={styles.title}>{title}</span>
    </Flex>
  </Link>
);

export default HomeNavigationItem;
