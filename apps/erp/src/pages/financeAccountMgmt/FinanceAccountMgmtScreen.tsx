import { Button, Flex, message } from '@slt/base-ui';
import { BatchDropdown, BizTable } from '@slt/biz-ui';
import {
  basicFinanceSettleAccountSettingDefaultAccount,
  financeSettleAccountPageQuery,
  financeSettleAccountTotalData,
  type FinanceSettleAccountPageQueryParams,
} from '@slt/services';
import type { ReactElement } from 'react';
import { useCallback, useMemo } from 'react';
import { getColumns, searchColumns, summaryData } from './columns';
import { AddOrEditAccountModal } from '@/components/biz';
import { useFinanceAccountMgmtScreen } from './useFinanceAccountMgmtScreen';
import { useOpenTab } from '@/hooks/useOpenTab';
import { net } from '@slt/net';

/**
 * @name 财务-账户管理
 */
const FinanceAccountMgmtScreen = () => {
  const { openTab } = useOpenTab();

  const {
    tableRef,
    accountTypeOptions,
    mutateBatchEnable,
    mutateBatchDisable,
    mutateBatchDelete,
    handleSingleDelete,
    reload,
  } = useFinanceAccountMgmtScreen();

  const handleSetDefaultAccount = useCallback(
    async (id: string) => {
      const response = await net.fetch(
        basicFinanceSettleAccountSettingDefaultAccount({
          id,
        }),
      );
      if (response.success) {
        message.success('设置成功');
        reload();
      }
    },
    [reload],
  );

  const columns = useMemo(
    () =>
      getColumns({
        accountTypeOptions,
        reload,
        onDelete: handleSingleDelete,
        openTab,
        handleSetDefaultAccount,
      }),
    [
      accountTypeOptions,
      reload,
      handleSingleDelete,
      openTab,
      handleSetDefaultAccount,
    ],
  );

  const leftToolbar = useMemo((): ReactElement => {
    return (
      <Flex vertical={false} gap={8}>
        <AddOrEditAccountModal
          type="add"
          accountTypeOptions={accountTypeOptions}
          reload={reload}
          trigger={(onClick) => (
            <Button
              color="primary"
              variant="solid"
              authId="109"
              onClick={onClick}
            >
              新增
            </Button>
          )}
        />
        <BatchDropdown
          tableRef={tableRef}
          reload={reload}
          enableProps={{
            authId: '113',
            tableId: '1730862193',
            batchResult: true,
            onConfirm: (ids) => {
              return mutateBatchEnable({ ids: ids.join(',') });
            },
          }}
          disableProps={{
            authId: '112',
            tableId: '1730862204',
            batchResult: true,
            onConfirm: (ids) => {
              return mutateBatchDisable({ ids: ids.join(',') });
            },
          }}
          deleteProps={{
            authId: '111',
            tableId: '1730862214',
            batchResult: true,
            onConfirm: (ids) => {
              return mutateBatchDelete({ ids: ids.join(',') });
            },
          }}
        />
      </Flex>
    );
  }, [
    tableRef,
    accountTypeOptions,
    reload,
    mutateBatchEnable,
    mutateBatchDisable,
    mutateBatchDelete,
  ]);

  return (
    <BizTable
      table={{
        id: '1730798384',
        columns,
        tableRef,
        rowSelection: { type: 'checkbox', columnWidth: 42 },
        rowKey: 'id',
        wrapperClassName: 'px-sm',
      }}
      summaryApi={financeSettleAccountTotalData}
      summaryData={summaryData}
      search={{ searchColumns, initialValues: { enable: 1 } }}
      requestConfig={{
        api: financeSettleAccountPageQuery,
      }}
      toolbar={{ left: leftToolbar }}
    />
  );
};

export default FinanceAccountMgmtScreen;
