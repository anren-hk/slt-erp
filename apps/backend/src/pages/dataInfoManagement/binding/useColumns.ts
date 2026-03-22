import type { FormItemConfigType, TableColumnType } from '@slt/base-ui';
import { useMemo } from 'react';
import type { BindingDTO } from '../types';

export const useColumns = () => {
  const columns: TableColumnType<BindingDTO>[] = useMemo(
    () => [
      {
        key: 'bindingName',
        title: '装帧名称',
        dataIndex: 'bindingName',
        width: 300,
      },
    ],
    [],
  );

  const searchColumns = useMemo(
    () => [
      {
        key: 'bindingName',
        type: 'input' as FormItemConfigType,
        formItemProps: {
          label: '装帧名称',
          name: 'bindingName',
        },
        fieldProps: {
          placeholder: '请输入装帧名称',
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
