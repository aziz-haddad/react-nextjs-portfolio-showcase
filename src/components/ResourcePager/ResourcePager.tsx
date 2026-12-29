'use client';

import { LeftOutlined, RightOutlined } from '@ant-design/icons';
import Link from 'next/link';

import { type Neighbor, useResourceNeighbors } from '@/api/queries';
import type { ResourceType } from '@/types/resource-type';

import styles from './ResourcePager.module.css';

interface PagerLinkProps {
  resource: ResourceType;
  neighbor: Neighbor;
  direction: 'previous' | 'next';
}

const PagerLink = ({ resource, neighbor, direction }: PagerLinkProps) => {
  const isNext = direction === 'next';
  return (
    <Link
      href={`/${resource}/${neighbor.id}`}
      rel={isNext ? 'next' : 'prev'}
      className={`${styles.link} ${isNext ? styles.next : ''}`}
    >
      {!isNext && <LeftOutlined aria-hidden />}
      <span className={styles.text}>
        <span className={styles.caption}>{isNext ? 'Next' : 'Previous'}</span>
        <span className={styles.label}>{neighbor.label}</span>
      </span>
      {isNext && <RightOutlined aria-hidden />}
    </Link>
  );
};

/** Previous/next links between resources of the same type, in API order. */
const ResourcePager = ({ resource, id }: { resource: ResourceType; id: string }) => {
  const { previous, next } = useResourceNeighbors(resource, id);

  if (!previous && !next) return null;

  return (
    <nav aria-label="Previous and next" className={styles.pager}>
      {previous && <PagerLink resource={resource} neighbor={previous} direction="previous" />}
      {next && <PagerLink resource={resource} neighbor={next} direction="next" />}
    </nav>
  );
};

export default ResourcePager;
