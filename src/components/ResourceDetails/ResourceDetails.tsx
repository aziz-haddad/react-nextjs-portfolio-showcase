'use client';

import { Breadcrumb, Flex, Spin, Typography } from 'antd';
import Link from 'next/link';
import type { ReactNode } from 'react';

import DataEntry from '@/components/DataEntry/DataEntry';
import ResourceImage from '@/components/ResourceImage/ResourceImage';
import ResourcePager from '@/components/ResourcePager/ResourcePager';
import type { ResourceType } from '@/types/resource-type';

const ALWAYS_HIDDEN = ['url', 'name'];

interface ResourceDetailsProps<T> {
  title?: string;
  data?: T;
  isPending: boolean;
  isError: boolean;
  backLink: { href: string; label: string };
  /** Drives the picture and the previous/next links. */
  resource: ResourceType;
  id: string;
  /** Primitive fields not to render generically (e.g. because a child renders them richer). */
  hiddenProps?: (keyof T & string)[];
  children?: ReactNode;
}

const ResourceDetails = <T extends object>({
  title,
  data,
  isPending,
  isError,
  backLink,
  resource,
  id,
  hiddenProps = [],
  children,
}: ResourceDetailsProps<T>) => {
  if (isError) {
    return <Typography.Text type="danger">Failed to load data.</Typography.Text>;
  }

  if (isPending) return <Spin aria-label="Loading" />;

  const entries = Object.entries(data ?? {}).filter(
    ([key, value]) =>
      typeof value === 'string' &&
      !ALWAYS_HIDDEN.includes(key) &&
      !(hiddenProps as string[]).includes(key)
  );

  return (
    <Flex vertical gap="middle">
      <Breadcrumb
        items={[
          { title: <Link href="/">Home</Link> },
          { title: <Link href={backLink.href}>{backLink.label}</Link> },
          { title },
        ]}
      />

      <Typography.Title level={1}>{title}</Typography.Title>

      <Flex wrap="wrap" gap="large" align="flex-start">
        <ResourceImage resource={resource} id={id} alt={title ?? ''} />
        <Flex wrap="wrap" gap="middle" flex="1 1 280px" align="flex-start">
          {entries.map(([key, value]) => (
            <DataEntry key={key} label={key} value={value as string} />
          ))}
        </Flex>
      </Flex>

      {children}

      <ResourcePager resource={resource} id={id} />
    </Flex>
  );
};

export default ResourceDetails;
