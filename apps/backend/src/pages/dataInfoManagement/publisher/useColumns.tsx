import type { FormItemConfigType, TableColumnType } from '@slt/base-ui';
import { useMemo } from 'react';
import type { PublisherDTO } from '../types';

export const useColumns = () => {
  const columns: TableColumnType<PublisherDTO>[] = useMemo(
    () => [
      {
        key: 'publisherName',
        title: '出版社名称',
        dataIndex: 'publisherName',
        width: 300,
      },
    ],
    [],
  );

  const searchColumns = useMemo(
    () => [
      {
        key: 'publisherName',
        type: 'input' as FormItemConfigType,
        formItemProps: {
          label: '出版社名称',
          name: 'publisherName',
        },
        fieldProps: {
          placeholder: '请输入出版社名称',
        },
      },
    ],
    [],
  );

  return {
    columns,
    searchColumns,
  };
};
