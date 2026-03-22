import { useOpenTab } from '@/hooks/useOpenTab';
import { useTabRefresh } from '@/hooks/useTabRefresh';
import { Button, Flex } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import { onFormatTimeRange } from '@slt/base-utils';
import type { BizTableRef } from '@slt/biz-ui';
import { BatchDropdown, BizTable } from '@slt/biz-ui';
import { useMutation } from '@slt/net-query';
import {
  stockSyncRuleSList,
  stockSyncRulesDelete,
  stockSyncRulesEnableOrDisable,
} from '@slt/services';
import { clsx } from 'clsx';
import type { ReactElement } from 'react';
import { useMemo, useRef } from 'react';
import { getTableColumns, searchConfigs } from './columns';
import { AddInventorySyncRuleModal } from './components/addInventorySyncRules';
import { InventorySyncPermissions } from '../permission';

/**
 * @description 仓库同步规则
 * @author hyi
 * @date 2024-1-13
 */
const PromotionStrategyScreen = () => {
  const tableRef = useRef<BizTableRef<CommonRecord>>(null);

  const { openTab } = useOpenTab();

  const { mutate: mutateStockSyncRulesEnableOrDisable } = useMutation(
    stockSyncRulesEnableOrDisable,
  );

  const { mutate: mutateStockSyncDelete } = useMutation(stockSyncRulesDelete);

  const reload = async () => {
    await tableRef.current?.reload();
  };

  const tableColumns = useMemo(() => {
    return getTableColumns({
      reload,
      mutateStockSyncDelete,
      openTab,
      mutateStockSyncRulesEnableOrDisable,
    });
  }, [mutateStockSyncDelete, openTab, mutateStockSyncRulesEnableOrDisable]);

  useTabRefresh({ refreshFunc: reload });
  const leftToolbar = useMemo((): ReactElement => {
    return (
      <Flex vertical={false} gap={8}>
        <Button
          type="primary"
          authId={InventorySyncPermissions.库存同步规则新增}
        >
          <AddInventorySyncRuleModal
            authId={InventorySyncPermissions.库存同步规则新增}
            type="add"
            reload={reload}
          />
        </Button>
        <BatchDropdown
          tableRef={tableRef}
          enableProps={{
            batchResult: true,
            tableId: '1730881468',
            authId: InventorySyncPermissions.库存同步规则启用,
            onConfirm: (ids) => {
              return mutateStockSyncRulesEnableOrDisable({
                ids: ids as string[],
                enable: true,
              });
            },
          }}
          disableProps={{
            batchResult: true,
            tableId: '1730881477',
            authId: InventorySyncPermissions.库存同步规则禁用,
            onConfirm: async (ids) => {
              return await mutateStockSyncRulesEnableOrDisable({
                ids: ids as string[],
                enable: false,
              });
            },
          }}
          reload={reload}
        />
      </Flex>
    );
  }, [mutateStockSyncRulesEnableOrDisable]);

  return (
    <>
      <BizTable
        table={{
          id: '1730357315',
          columns: tableColumns,
          rowSelection: { type: 'checkbox' },
          tableRef,
          rowKey: 'id',
          wrapperClassName: clsx('px-sm'),
        }}
        toolbar={{ left: leftToolbar }}
        search={{ className: clsx('px-sm'), searchColumns: searchConfigs }}
        requestConfig={{
          api: stockSyncRuleSList(),
          beforeData: {
            beforeSearchData: (params) => {
              let newParams = { ...params };
              const { createTime } = newParams;
              if (createTime?.length) {
                newParams = {
                  ...newParams,
                  ...onFormatTimeRange('createTime', createTime),
                };
              }

              delete newParams.createTime;
              return newParams;
            },
          },
        }}
      />
    </>
  );
};

export default PromotionStrategyScreen;
