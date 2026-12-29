'use client';

import type { TableColumnsType } from 'antd';
import Link from 'next/link';

import ResourceTable from '@/components/ResourceTable/ResourceTable';
import type { Species } from '@/types/api/species';
import { getResourcePath } from '@/utilities/string-utilities';

const columns: TableColumnsType<Species> = [
  {
    title: 'Name',
    dataIndex: 'name',
    render: (_, record) => <Link href={getResourcePath('species', record.url)}>{record.name}</Link>,
  },
  { title: 'Classification', dataIndex: 'classification' },
  { title: 'Language', dataIndex: 'language' },
];

const SpeciesList = () => (
  <ResourceTable<Species> title="Species" resource="species" columns={columns} />
);

export default SpeciesList;
