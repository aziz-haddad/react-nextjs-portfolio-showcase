'use client';

import type { TableColumnsType } from 'antd';
import dayjs from 'dayjs';
import Link from 'next/link';

import ResourceTable from '@/components/ResourceTable/ResourceTable';
import type { Film } from '@/types/api/film';
import { formatDate, getResourcePath } from '@/utilities/string-utilities';

const byDate = (key: 'release_date' | 'created' | 'edited') => (a: Film, b: Film) =>
  dayjs(a[key]).valueOf() - dayjs(b[key]).valueOf();

const byText = (key: 'director' | 'producer') => (a: Film, b: Film) => a[key].localeCompare(b[key]);

const columns: TableColumnsType<Film> = [
  {
    title: 'Title',
    dataIndex: 'title',
    render: (_, film) => <Link href={getResourcePath('films', film.url)}>{film.title}</Link>,
  },
  {
    title: 'Episode',
    dataIndex: 'episode_id',
    sorter: (a, b) => a.episode_id - b.episode_id,
    defaultSortOrder: 'ascend',
  },
  { title: 'Director', dataIndex: 'director', sorter: byText('director') },
  { title: 'Producer', dataIndex: 'producer', sorter: byText('producer') },
  {
    title: 'Release Date',
    dataIndex: 'release_date',
    sorter: byDate('release_date'),
    render: formatDate,
  },
  { title: 'Created', dataIndex: 'created', sorter: byDate('created'), render: formatDate },
  { title: 'Last Edited', dataIndex: 'edited', sorter: byDate('edited'), render: formatDate },
];

const Films = () => <ResourceTable<Film> title="Films" resource="films" columns={columns} />;

export default Films;
