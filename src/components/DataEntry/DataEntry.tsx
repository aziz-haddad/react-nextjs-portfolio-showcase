import { Flex, Typography } from 'antd';
import dayjs from 'dayjs';
import type { ReactNode } from 'react';

import { formatDate, transformKeyToLabel } from '@/utilities/string-utilities';

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}(T[\d:.]+Z?)?$/;

const isDate = (value: string) => DATE_PATTERN.test(value) && dayjs(value).isValid();

interface DataEntryProps {
  label: string;
  value?: ReactNode;
}

const DataEntry = ({ label, value }: DataEntryProps) => (
  <Flex vertical>
    <Typography.Text type="secondary">{transformKeyToLabel(label)}</Typography.Text>
    {!value ? (
      <Typography.Text>-</Typography.Text>
    ) : typeof value === 'string' ? (
      <Typography.Text>{isDate(value) ? formatDate(value) : value}</Typography.Text>
    ) : (
      value
    )}
  </Flex>
);

export default DataEntry;
