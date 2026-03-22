import type { FormItemConfigType, TableColumnType } from '@slt/base-ui';
import { useMemo } from 'react';
import type { PaperDTO } from '../types';

export const useColumns = () => {
  const columns: TableColumnType<PaperDTO>[] = useMemo(
    () => [
      {
        key: 'paperName',
        title: '纸张类型名称',
        dataIndex: 'paperName',
        width: 300,
      },
    ],
    [],
  );

  const searchColumns = useMemo(
    () => [
      {
        key: 'paperName',
        type: 'input' as FormItemConfigType,
        formItemProps: {
          label: '纸张类型名称',
          name: 'paperName',
        },
        fieldProps: {
          placeholder: '请输入纸张类型名称',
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
