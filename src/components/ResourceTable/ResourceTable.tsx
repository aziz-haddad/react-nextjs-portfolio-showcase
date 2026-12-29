'use client';

import { Breadcrumb, Flex, Table, type TableColumnsType, Typography } from 'antd';
import Link from 'next/link';
import { useState } from 'react';

import { useResourceList } from '@/api/queries';
import type { ResourceType } from '@/types/resource-type';

interface ResourceTableProps<T> {
  title: string;
  resource: ResourceType;
  columns: TableColumnsType<T>;
}

/** SWAPI pages are fixed at 10 items. */
const PAGE_SIZE = 10;

const ResourceTable = <T extends { url: string }>({
  title,
  resource,
  columns,
}: ResourceTableProps<T>) => {
  const [page, setPage] = useState(1);
  const { data, isPending, isError, isPlaceholderData } = useResourceList<T>(resource, page);

  if (isError) {
    return <Typography.Text type="danger">Failed to load {title.toLowerCase()}.</Typography.Text>;
  }

  return (
    <Flex vertical>
      <Breadcrumb items={[{ title: <Link href="/">Home</Link> }, { title }]} />

      <Typography.Title level={1}>{title}</Typography.Title>

      <Table<T>
        columns={columns}
        dataSource={data?.results}
        loading={isPending || isPlaceholderData}
        rowKey="url"
        scroll={{ x: 'max-content' }}
        pagination={{
          current: page,
          pageSize: PAGE_SIZE,
          showSizeChanger: false,
          total: data?.count,
          onChange: setPage,
          hideOnSinglePage: true,
        }}
      />
    </Flex>
  );
};

export default ResourceTable;
