import type { BizTableRef } from '@slt/biz-ui';
import type { StatementListVO, StatementQueryPageParams } from '@slt/services';
import { useRef } from 'react';
import type { StatementListProps } from '../types';
import { useStatementListColumns } from './useStatementListColumns';
import { useTabRefresh } from '@/hooks/useTabRefresh';
import { transformTime } from '../utils';

export const useStatementList = (options: StatementListProps) => {
  const { type } = options;

  const tableRef = useRef<BizTableRef<StatementListVO>>(null);

  const { searchColumns, columns } = useStatementListColumns({
    type,
    tableRef,
  });

  useTabRefresh({
    refreshFunc: () => {
      tableRef.current?.reload();
    },
  });

  const beforeSearchData = (data: StatementQueryPageParams) => {
    transformTime(data);
    return data;
  };

  return {
    type,
    tableRef,
    searchColumns,
    columns,
    beforeSearchData,
  };
};
