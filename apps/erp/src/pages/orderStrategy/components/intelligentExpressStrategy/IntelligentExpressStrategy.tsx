import { OrderStrategyType } from '@/components/biz';
import { routerMap } from '@/router/routerMap';
import { useCallback, useMemo } from 'react';
import type { OrderStrategyCommonProps } from '../../OrderStrategy.types';
import { getSearchColumns, getTableColumns } from '../columns';
import { StrategyList } from '../strategyList/StrategyList';
import type { StrategyListGetColumnsParams } from '../strategyList/StrategyList.types';

/**
 * @name 智能快递策略
 */
export const IntelligentExpressStrategy = (props: OrderStrategyCommonProps) => {
  const { tableRef } = props;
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
          { index: 2, content: { title: '指定物流', key: 'logisticsName' } },
        ],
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
      tableId="1733130511"
      tableRef={tableRef}
      addStrategyRoute={routerMap.orderIntelligentExpressStrategyAdd.route}
      editStrategyRoute={routerMap.orderIntelligentExpressStrategyEdit.route}
      strategyType={OrderStrategyType['智能快递策略']}
      searchColumns={searchColumns}
      getColumns={getColumns}
    />
  );
};
