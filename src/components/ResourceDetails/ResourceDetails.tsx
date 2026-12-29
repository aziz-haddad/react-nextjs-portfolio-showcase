'use client';

import { Breadcrumb, Flex, Spin, Typography } from 'antd';
import Link from 'next/link';
import type { ReactNode } from 'react';

import DataEntry from '@/components/DataEntry/DataEntry';

const ALWAYS_HIDDEN = ['url', 'name'];

interface ResourceDetailsProps<T> {
  title?: string;
  data?: T;
  isPending: boolean;
  isError: boolean;
  backLink: { href: string; label: string };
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

      <Flex wrap="wrap" gap="middle">
        {entries.map(([key, value]) => (
          <DataEntry key={key} label={key} value={value as string} />
        ))}
      </Flex>

      {children}
    </Flex>
  );
};

export default ResourceDetails;
