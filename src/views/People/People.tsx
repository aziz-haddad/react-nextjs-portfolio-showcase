'use client';

import type { TableColumnsType } from 'antd';
import Link from 'next/link';

import ResourceTable from '@/components/ResourceTable/ResourceTable';
import type { Person } from '@/types/api/person';
import { getResourcePath } from '@/utilities/string-utilities';

const columns: TableColumnsType<Person> = [
  {
    title: 'Name',
    dataIndex: 'name',
    render: (_, record) => <Link href={getResourcePath('people', record.url)}>{record.name}</Link>,
  },
  { title: 'Gender', dataIndex: 'gender' },
  { title: 'Birth Year', dataIndex: 'birth_year' },
];

const People = () => <ResourceTable<Person> title="People" resource="people" columns={columns} />;

export default People;
