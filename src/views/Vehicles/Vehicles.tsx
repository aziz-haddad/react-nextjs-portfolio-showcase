'use client';

import type { TableColumnsType } from 'antd';
import Link from 'next/link';

import ResourceTable from '@/components/ResourceTable/ResourceTable';
import type { Vehicle } from '@/types/api/vehicle';
import { getResourcePath } from '@/utilities/string-utilities';

const columns: TableColumnsType<Vehicle> = [
  {
    title: 'Name',
    dataIndex: 'name',
    render: (_, record) => (
      <Link href={getResourcePath('vehicles', record.url)}>{record.name}</Link>
    ),
  },
  { title: 'Model', dataIndex: 'model' },
  { title: 'Manufacturer', dataIndex: 'manufacturer' },
];

const Vehicles = () => (
  <ResourceTable<Vehicle> title="Vehicles" resource="vehicles" columns={columns} />
);

export default Vehicles;
