import { useRef } from 'react';
import { useManagementColumns } from './useManagementColumns';
import type { BizTableRef } from '@slt/biz-ui';
import type { StockSaleTargetListVO } from '@slt/services';
import { useTabRefresh } from '@/hooks/useTabRefresh';

export const useManagement = () => {
  const tableRef = useRef<BizTableRef<StockSaleTargetListVO>>(null);
  const { searchColumns, columns } = useManagementColumns();

  useTabRefresh({
    refreshFunc: () => {
      tableRef.current?.reload();
    },
  });

  return {
    tableRef,
    searchColumns,
    columns,
  };
};
