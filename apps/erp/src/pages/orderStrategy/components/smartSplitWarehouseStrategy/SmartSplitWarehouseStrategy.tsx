import { OrderStrategyType } from '@/components/biz';
import { routerMap } from '@/router/routerMap';
import { useCallback, useMemo } from 'react';
import type { OrderStrategyCommonProps } from '../../OrderStrategy.types';
import { getSearchColumns, getTableColumns } from '../columns';
import { StrategyList } from '../strategyList/StrategyList';
import type { StrategyListGetColumnsParams } from '../strategyList/StrategyList.types';

/**
 * @name 智能分仓策略
 */
export const SmartSplitWarehouseStrategy = (
  props: OrderStrategyCommonProps,
) => {
  const { tableRef, inventoryIntelligenceWarehouseEnable } = props;
  const searchColumns = useMemo(() => getSearchColumns({}), []);
  const getColumns = useCallback(
    ({
      onDelete,
      onEdit,
      onEnableChange,
      isOperate,
    }: StrategyListGetColumnsParams) => {
      return getTableColumns({
        extraColumns: [
          { index: 3, content: { title: '仓库', key: 'warehouseName' } },
        ],
        onDelete,
        onEdit,
        onEnableChange,
        isOperate,
      });
    },
    [],
  );

  const { addStrategyRoute, editStrategyRoute } = useMemo(() => {
    if (inventoryIntelligenceWarehouseEnable) {
      return {
        addStrategyRoute:
          routerMap.orderSmartSplitWarehouseStockStrategyAdd.route,
        editStrategyRoute:
          routerMap.orderSmartSplitWarehouseStockStrategyEdit.route,
      };
    }
    return {
      addStrategyRoute: routerMap.orderSmartSplitWarehouseStrategyAdd.route,
      editStrategyRoute: routerMap.orderSmartSplitWarehouseStrategyEdit.route,
    };
  }, [inventoryIntelligenceWarehouseEnable]);

  return (
    <StrategyList
      tableId="1733129586"
      tableRef={tableRef}
      addStrategyRoute={addStrategyRoute}
      editStrategyRoute={editStrategyRoute}
      strategyType={OrderStrategyType['智能分仓策略']}
      searchColumns={searchColumns}
      getColumns={getColumns}
      inventoryIntelligenceWarehouseEnable={
        inventoryIntelligenceWarehouseEnable
      }
    />
  );
};
