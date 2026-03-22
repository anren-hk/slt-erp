import type { FormItemConfigType, TableColumnType } from '@slt/base-ui';
import { useMemo } from 'react';
import type { FormatDTO } from '../types';

export const useColumns = () => {
  const columns: TableColumnType<FormatDTO>[] = useMemo(
    () => [
      {
        key: 'formatName',
        title: '开本名称',
        dataIndex: 'formatName',
        width: 300,
      },
    ],
    [],
  );

  const searchColumns = useMemo(
    () => [
      {
        key: 'formatName',
        type: 'input' as FormItemConfigType,
        formItemProps: {
          label: '开本名称',
          name: 'formatName',
        },
        fieldProps: {
          placeholder: '请输入开本名称',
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
