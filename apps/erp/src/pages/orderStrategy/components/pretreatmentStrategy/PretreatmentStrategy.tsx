import { OrderStrategyType } from '@/components/biz';
import { routerMap } from '@/router/routerMap';
import { Switch, msgSuccess } from '@slt/base-ui';
import { net } from '@slt/net';
import { omsOrderStrategyUpdateTackingCalculate } from '@slt/services';
import { useCallback, useMemo } from 'react';
import type { OrderStrategyCommonProps } from '../../OrderStrategy.types';
import { getSearchColumns, getTableColumns } from '../columns';
import { StrategyList } from '../strategyList/StrategyList';
import type { StrategyListGetColumnsParams } from '../strategyList/StrategyList.types';

/**
 * @name 预处理策略
 */
export const PretreatmentStrategy = (props: OrderStrategyCommonProps) => {
  const { tableRef } = props;
  const searchColumns = useMemo(() => getSearchColumns({}), []);

  const handleOverlayCalcChange = useCallback(
    async (id: string, checked: boolean, reload: () => void) => {
      const params = {
        strategyType: OrderStrategyType['预处理策略'],
        ids: [id],
        enable: checked,
      };
      const res = await net.fetch(
        omsOrderStrategyUpdateTackingCalculate(params),
      );
      if (res.success && res.data) {
        msgSuccess('修改成功');
        reload();
      }
    },
    [],
  );

  const getColumns = useCallback(
    ({
      onDelete,
      onEdit,
      onEnableChange,
      reload,
      isOperate,
    }: StrategyListGetColumnsParams) => {
      return getTableColumns({
        extraColumns: [
          {
            index: 4,
            content: {
              title: '叠加计算',
              key: 'stackingCalculate',
              render: (val, record) => (
                <Switch
                  disabled={!isOperate}
                  value={!!val}
                  onChange={(checked) => {
                    handleOverlayCalcChange(record.id, checked, reload);
                  }}
                />
              ),
            },
          },
        ],
        onDelete,
        onEdit,
        onEnableChange,
        isOperate,
      });
    },
    [handleOverlayCalcChange],
  );

  return (
    <StrategyList
      tableId="1733125298"
      tableRef={tableRef}
      addStrategyRoute={routerMap.orderPretreatmentStrategyAdd.route}
      editStrategyRoute={routerMap.orderPretreatmentStrategyEdit.route}
      strategyType={OrderStrategyType['预处理策略']}
      searchColumns={searchColumns}
      getColumns={getColumns}
    />
  );
};
