import { OrderStrategyType } from '@/components/biz';
import { routerMap } from '@/router/routerMap';
import { useCallback, useMemo } from 'react';
import type { OrderStrategyCommonProps } from '../../OrderStrategy.types';
import { getSearchColumns, getTableColumns } from '../columns';
import { StrategyList } from '../strategyList/StrategyList';
import type { StrategyListGetColumnsParams } from '../strategyList/StrategyList.types';

/**
 * @name 拆单策略
 */
export const SplitOrderStrategy = (props: OrderStrategyCommonProps) => {
  const { tableRef } = props;
  const searchColumns = useMemo(
    () => getSearchColumns({ filterKeys: ['spuNos', 'skuNos'] }),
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
        extraColumns: [
          { index: 2, content: { title: '拆分类型', key: 'splitTypeName' } },
        ],
        filterKeys: ['strategyOrder', 'effectiveTime'],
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
      tableId="1733130848"
      tableRef={tableRef}
      addStrategyRoute={routerMap.orderSplitStrategyAdd.route}
      editStrategyRoute={routerMap.orderSplitStrategyEdit.route}
      strategyType={OrderStrategyType['拆单策略']}
      searchColumns={searchColumns}
      getColumns={getColumns}
    />
  );
};
