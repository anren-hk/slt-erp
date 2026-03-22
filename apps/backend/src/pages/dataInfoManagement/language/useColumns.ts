import type { FormItemConfigType, TableColumnType } from '@slt/base-ui';
import { useMemo } from 'react';
import type { LanguageDTO } from '../types';

export const useColumns = () => {
  const columns: TableColumnType<LanguageDTO>[] = useMemo(
    () => [
      {
        key: 'languageName',
        title: '语种名称',
        dataIndex: 'languageName',
        width: 300,
      },
    ],
    [],
  );

  const searchColumns = useMemo(
    () => [
      {
        key: 'languageName',
        type: 'input' as FormItemConfigType,
        formItemProps: {
          label: '语种名称',
          name: 'languageName',
        },
        fieldProps: {
          placeholder: '请输入语种名称',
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
