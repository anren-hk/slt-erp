import type { EditableTableColumnType } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import { AddressCascader } from '@slt/biz-ui';
import { useMemo } from 'react';

export const useColumns = () => {
  const columns = useMemo((): EditableTableColumnType<CommonRecord>[] => {
    return [
      {
        title: '设为默认',
        key: 'preset',
        valueType: 'switch',
        width: 68,
      },
      {
        title: '联系人',
        key: 'contactName',
        valueType: 'input',
        width: 120,
        fieldProps: {
          maxLength: 20,
        },
      },
      {
        title: '联系电话',
        key: 'mobile',
        valueType: 'input',
        width: 120,
      },
      {
        title: '省/市/区/街道',
        key: 'address',
        renderFormItem: () => {
          return <AddressCascader labelInValue size="small" />;
        },
        width: 240,
      },
      {
        title: '详细地址',
        key: 'detailAddress',
        valueType: 'input',
        width: 240,
        fieldProps: {
          maxLength: 50,
        },
      },
    ];
  }, []);

  return { columns };
};
