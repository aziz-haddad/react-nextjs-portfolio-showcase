'use client';

import { Breadcrumb, Flex, Table, type TableColumnsType, Typography } from 'antd';
import Link from 'next/link';
import { useMemo, useState } from 'react';

import { PAGE_SIZE, useResourceList } from '@/api/queries';
import ResourceAvatar from '@/components/ResourceAvatar/ResourceAvatar';
import type { ResourceType } from '@/types/resource-type';
import { getIdFromUrl } from '@/utilities/string-utilities';

import styles from './ResourceTable.module.css';

interface ResourceTableProps<T> {
  title: string;
  resource: ResourceType;
  columns: TableColumnsType<T>;
}

const ResourceTable = <T extends { url: string }>({
  title,
  resource,
  columns,
}: ResourceTableProps<T>) => {
  const [page, setPage] = useState(1);
  const { data, isPending, isError, isPlaceholderData } = useResourceList<T>(resource, page);

  const columnsWithAvatar = useMemo<TableColumnsType<T>>(
    () => [
      {
        key: 'avatar',
        title: <span className={styles.visuallyHidden}>Picture</span>,
        width: 56,
        render: (_, record) => {
          const id = getIdFromUrl(record.url);
          return id && <ResourceAvatar resource={resource} id={id} />;
        },
      },
      ...columns,
    ],
    [resource, columns]
  );

  if (isError) {
    return <Typography.Text type="danger">Failed to load {title.toLowerCase()}.</Typography.Text>;
  }

  return (
    <Flex vertical>
      <Breadcrumb items={[{ title: <Link href="/">Home</Link> }, { title }]} />

      <Typography.Title level={1}>{title}</Typography.Title>

      <Table<T>
        columns={columnsWithAvatar}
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
