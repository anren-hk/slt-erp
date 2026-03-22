import { OrderStrategyType } from '@/components/biz';
import { routerMap } from '@/router/routerMap';
import { useCallback, useMemo } from 'react';
import type { OrderStrategyCommonProps } from '../../OrderStrategy.types';
import { getSearchColumns, getTableColumns } from '../columns';
import { StrategyList } from '../strategyList/StrategyList';
import type { StrategyListGetColumnsParams } from '../strategyList/StrategyList.types';

/**
 * @name 智能审核策略
 */
export const IntelligentAuditStrategy = (props: OrderStrategyCommonProps) => {
  const { tableRef } = props;
  const searchColumns = useMemo(
    () => getSearchColumns({ filterKeys: ['spuNos'] }),
    [],
  );
  const getColumns = useCallback(
    ({
      onDelete,
      onEdit,
      onEnableChange,
      isOperate,
    }: StrategyListGetColumnsParams) => {
      return getTableColumns({
        onDelete,
        onEdit,
        onEnableChange,
        isOperate,
      });
    },
    [],
  );

  return (
    <StrategyList
      tableId="1733125313"
      tableRef={tableRef}
      addStrategyRoute={routerMap.orderIntelligentAuditStrategyAdd.route}
      editStrategyRoute={routerMap.orderIntelligentAuditStrategyEdit.route}
      strategyType={OrderStrategyType['智能审核策略']}
      searchColumns={searchColumns}
      getColumns={getColumns}
    />
  );
};
