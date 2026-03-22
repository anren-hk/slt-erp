import { isNil } from 'lodash-es';
import { useOpenTab } from '@/hooks/useOpenTab';
import type { EditExtraParams, StrategyListProps } from './StrategyList.types';
import { useCallback, useMemo } from 'react';
import { Modal, msgSuccess, msgWarn } from '@slt/base-ui';
import { useMutation } from '@slt/net-query';
import {
  omsOrderStrategyBatchEnable,
  omsOrderStrategyDeleteById,
} from '@slt/services';
import { net } from '@slt/net';
import {
  IntelligenceWarehouseTypeEnable,
  OrderStrategyType,
} from '@/components/biz/strategyForm/configs';

export const useStrategyList = (props: StrategyListProps) => {
  const {
    tableRef,
    addStrategyRoute,
    editStrategyRoute,
    strategyType,
    searchColumns,
    tableId,
    hideBatchAction = false,
    formInitialValues,
    addAuthId,
    getColumns,
    isOperate,
    inventoryIntelligenceWarehouseEnable,
  } = props;
  const { openTab } = useOpenTab();

  const { mutate: mutateBatchEnable } = useMutation(
    omsOrderStrategyBatchEnable,
  );
  const { mutate: mutateBatchDisable } = useMutation(
    omsOrderStrategyBatchEnable,
  );

  const handleReload = useCallback(() => {
    tableRef.current?.reload();
  }, [tableRef]);

  const handleAddStrategy = useCallback(() => {
    openTab(addStrategyRoute);
  }, [addStrategyRoute, openTab]);

  const beforeOperateCheck = useCallback(
    (extraParams?: EditExtraParams) => {
      let result = true;
      const { intelligenceWarehouseType } = extraParams || {};
      /**智能分仓策略编辑前判断系统配置-订单设置中是否开启按库存智能分仓 */
      if (
        OrderStrategyType['智能分仓策略'] ===
        (strategyType as OrderStrategyType) &&
        !isNil(inventoryIntelligenceWarehouseEnable) &&
        !isNil(intelligenceWarehouseType) &&
        inventoryIntelligenceWarehouseEnable !==
        IntelligenceWarehouseTypeEnable[
        intelligenceWarehouseType as keyof typeof IntelligenceWarehouseTypeEnable
        ]
      ) {
        result = false;
        msgWarn(
          `${inventoryIntelligenceWarehouseEnable ? '开启' : '关闭'}按库存智能分仓配置后，请先刷新列表后再进行操作`,
        );
      }

      return result;
    },
    [inventoryIntelligenceWarehouseEnable, strategyType],
  );

  const handleEditStrategy = useCallback(
    (id: string, extraParams?: EditExtraParams) => {
      if (beforeOperateCheck(extraParams)) {
        openTab(editStrategyRoute, { search: { id } });
      }
    },
    [beforeOperateCheck, editStrategyRoute, openTab],
  );

  const handleDeleteStrategy = useCallback(
    (id: string, extraParams?: EditExtraParams) => {
      if (beforeOperateCheck(extraParams)) {
        Modal.confirm({
          title: '提示',
          content: '是否确认删除当前策略？',
          onOk: () => {
            return new Promise((resolve, reject) => {
              const params = { ids: [id], strategyType };
              void net.fetch(omsOrderStrategyDeleteById(params)).then((res) => {
                if (res.success && res.data) {
                  msgSuccess('删除成功');
                  handleReload();
                  resolve(true);
                } else {
                  reject(new Error(res.message));
                }
              });
            });
          },
        });
      }
    },
    [beforeOperateCheck, strategyType, handleReload],
  );

  const handleEnableChange = useCallback(
    async (id: string, checked: boolean) => {
      const params = { ids: [id], enable: checked, strategyType };
      const res = await net.fetch(omsOrderStrategyBatchEnable(params));
      if (res.success && res.data) {
        msgSuccess('修改成功');
        handleReload();
      }
    },
    [strategyType, handleReload],
  );

  const columns = useMemo(
    () =>
      getColumns({
        reload: handleReload,
        onEdit: handleEditStrategy,
        onDelete: handleDeleteStrategy,
        onEnableChange: handleEnableChange,
        isOperate,
      }),
    [
      getColumns,
      handleReload,
      handleEditStrategy,
      handleDeleteStrategy,
      handleEnableChange,
      isOperate,
    ],
  );

  return {
    tableRef,
    strategyType,
    columns,
    searchColumns,
    tableId,
    hideBatchAction,
    formInitialValues,
    addAuthId,
    mutateBatchEnable,
    mutateBatchDisable,
    reload: handleReload,
    onAdd: handleAddStrategy,
  };
};
