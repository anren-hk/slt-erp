import { OrderStrategyType } from '@/components/biz';
import { routerMap } from '@/router/routerMap';
import { useOrderStrategyEnumData } from '@/store/system';
import { Switch, msgSuccess } from '@slt/base-ui';
import { net } from '@slt/net';
import {
  omsOrderStrategyUpdateGiftMultiply,
  omsOrderStrategyUpdateTackingCalculate,
} from '@slt/services';
import { useCallback, useMemo } from 'react';
import type { OrderStrategyCommonProps } from '../../OrderStrategy.types';
import { getSearchColumns, getTableColumns } from '../columns';
import { StrategyList } from '../strategyList/StrategyList';
import type { StrategyListGetColumnsParams } from '../strategyList/StrategyList.types';

/**
 * @name 赠品策略
 */
export const FreeGiftStrategy = (props: OrderStrategyCommonProps) => {
  const { tableRef } = props;
  const { giftTypeEnum = [] } = useOrderStrategyEnumData() || {};

  const searchColumns = useMemo(
    () =>
      getSearchColumns({
        extraColumns: [
          {
            index: 3,
            content: {
              type: 'select',
              formItemProps: {
                label: '促销类型',
                name: 'giftType',
              },
              fieldProps: {
                allowClear: true,
                options: giftTypeEnum,
                fieldNames: { label: 'value', value: 'key' },
              },
            },
          },
        ],
        filterKeys: ['spuNos'],
      }),
    [giftTypeEnum],
  );

  const handleCalcSwitchChange = useCallback(
    async (id: string, checked: boolean, reload: () => void) => {
      const params = {
        ids: [id],
        enable: checked,
        strategyType: OrderStrategyType['赠品策略'],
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

  const handleMultipleSwitchChange = useCallback(
    async (id: string, checked: boolean, reload: () => void) => {
      const params = {
        ids: [id],
        enable: checked,
        strategyType: OrderStrategyType['赠品策略'],
      };
      const res = await net.fetch(omsOrderStrategyUpdateGiftMultiply(params));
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
            index: 2,
            content: { title: '促销类型', key: 'giftTypeName' },
          },
          {
            index: 4,
            content: {
              title: '叠加计算',
              key: 'stackingCalculate',
              render: (value, record) => (
                <Switch
                  disabled={!isOperate}
                  value={!!value}
                  onChange={(checked) => {
                    handleCalcSwitchChange(record.id, checked, reload);
                  }}
                />
              ),
            },
          },
          {
            index: 5,
            content: {
              title: '赠品倍增',
              key: 'multiply',
              render: (value, record) => (
                <Switch
                  value={!!value}
                  onChange={(checked) => {
                    handleMultipleSwitchChange(record.id, checked, reload);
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
    [handleCalcSwitchChange, handleMultipleSwitchChange],
  );

  return (
    <StrategyList
      tableId="1733130848"
      tableRef={tableRef}
      addStrategyRoute={routerMap.orderFreeGiftStrategyAdd.route}
      editStrategyRoute={routerMap.orderFreeGiftStrategyEdit.route}
      strategyType={OrderStrategyType['赠品策略']}
      searchColumns={searchColumns}
      getColumns={getColumns}
    />
  );
};
