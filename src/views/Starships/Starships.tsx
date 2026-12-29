'use client';

import type { TableColumnsType } from 'antd';
import Link from 'next/link';

import ResourceTable from '@/components/ResourceTable/ResourceTable';
import type { Starship } from '@/types/api/starship';
import { getResourcePath } from '@/utilities/string-utilities';

const columns: TableColumnsType<Starship> = [
  {
    title: 'Name',
    dataIndex: 'name',
    render: (_, record) => (
      <Link href={getResourcePath('starships', record.url)}>{record.name}</Link>
    ),
  },
  { title: 'Model', dataIndex: 'model' },
  { title: 'Manufacturer', dataIndex: 'manufacturer' },
];

const Starships = () => (
  <ResourceTable<Starship> title="Starships" resource="starships" columns={columns} />
);

export default Starships;
