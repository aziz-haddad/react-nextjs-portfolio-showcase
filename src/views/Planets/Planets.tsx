'use client';

import type { TableColumnsType } from 'antd';
import Link from 'next/link';

import ResourceTable from '@/components/ResourceTable/ResourceTable';
import type { Planet } from '@/types/api/planet';
import { getResourcePath } from '@/utilities/string-utilities';

const columns: TableColumnsType<Planet> = [
  {
    title: 'Name',
    dataIndex: 'name',
    render: (_, record) => <Link href={getResourcePath('planets', record.url)}>{record.name}</Link>,
  },
  { title: 'Climate', dataIndex: 'climate' },
  { title: 'Population', dataIndex: 'population' },
];

const Planets = () => (
  <ResourceTable<Planet> title="Planets" resource="planets" columns={columns} />
);

export default Planets;
