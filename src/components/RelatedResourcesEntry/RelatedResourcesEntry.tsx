'use client';

import type { UseQueryResult } from '@tanstack/react-query';
import { Flex, Spin } from 'antd';
import Link from 'next/link';

import DataEntry from '@/components/DataEntry/DataEntry';
import type { ResourceType } from '@/types/resource-type';
import { getResourcePath } from '@/utilities/string-utilities';

type StringKeys<T> = { [K in keyof T]: T[K] extends string ? K : never }[keyof T];

interface RelatedResourcesEntryProps<T extends { url: string }> {
  queries: UseQueryResult<T>[];
  label: string;
  resource: ResourceType;
  /** Field used as link text; only string fields are allowed. */
  titleProp: StringKeys<T>;
}

const RelatedResourcesEntry = <T extends { url: string }>({
  queries,
  resource,
  label,
  titleProp,
}: RelatedResourcesEntryProps<T>) => {
  const isLoading = queries.some((query) => query.isPending);

  const links = queries.flatMap(({ data }) =>
    data
      ? [
          <Link key={data.url} href={getResourcePath(resource, data.url)}>
            {String(data[titleProp])}
          </Link>,
        ]
      : []
  );

  return (
    <DataEntry
      label={label}
      value={
        isLoading ? (
          <Spin size="small" aria-label={`Loading ${label.toLowerCase()}`} />
        ) : (
          links.length > 0 && (
            <Flex vertical gap={2}>
              {links}
            </Flex>
          )
        )
      }
    />
  );
};

export default RelatedResourcesEntry;
