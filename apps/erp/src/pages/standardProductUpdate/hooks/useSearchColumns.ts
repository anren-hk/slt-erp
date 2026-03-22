import type { QueryFormListItem } from '@slt/biz-ui';
import { useMemo } from 'react';

export const useSearchColumns = () => {
  const searchColumns = useMemo((): QueryFormListItem[] => {
    return [
      {
        formItemProps: {
          label: '商品编码',
          name: 'goodsNoList',
        },
        key: 'goodsNoList',
        type: 'batchInput',
        fieldProps: {
          placeholder: '请输入商品编码',
          allowClear: true,
        },
      },
      {
        formItemProps: {
          label: '商品名称',
          name: 'goodsName',
        },
        key: 'goodsName',
        type: 'input',
        fieldProps: {
          placeholder: '请输入商品名称',
        },
      },
    ];
  }, []);
  return { searchColumns };
};
