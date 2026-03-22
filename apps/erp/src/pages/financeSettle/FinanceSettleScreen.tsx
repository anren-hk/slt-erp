import { Button, Flex } from '@slt/base-ui';
import { BatchDropdown, BizTable } from '@slt/biz-ui';
import { financeSettleTypeConfigPageQuery } from '@slt/services';
import type { ReactElement } from 'react';
import { useMemo } from 'react';
import { getColumns, searchColumns } from './columns';
import { AddOrEditSettleTypeModal } from '@/components/biz';
import { useFinanceSettleScreen } from './useFinanceSettleScreen';

/**
 * @name 财务-结算方式
 */
const FinanceSettleScreen = () => {
  const {
    tableRef,
    reload,
    mutateBatchEnable,
    mutateBatchDisable,
    mutateBatchDelete,
    handleSingleDelete,
  } = useFinanceSettleScreen();

  const columns = useMemo(() => {
    return getColumns({
      reload,
      onDelete: handleSingleDelete,
    });
  }, [reload, handleSingleDelete]);

  const leftToolbar = useMemo((): ReactElement => {
    return (
      <Flex vertical={false} gap={8}>
        <AddOrEditSettleTypeModal
          trigger={(onClick) => (
            <Button type="primary" authId="116" onClick={onClick}>
              新增
            </Button>
          )}
          type="add"
          reload={reload}
        />
        <BatchDropdown
          tableRef={tableRef}
          reload={reload}
          enableProps={{
            authId: '120',
            tableId: '1730785265',
            batchResult: true,
            onConfirm: (ids) => {
              return mutateBatchEnable({ ids: ids.join(',') });
            },
          }}
          disableProps={{
            authId: '119',
            tableId: '1730785275',
            batchResult: true,
            onConfirm: (ids) => {
              return mutateBatchDisable({ ids: ids.join(',') });
            },
          }}
          deleteProps={{
            authId: '118',
            tableId: '1730785285',
            batchResult: true,
            onConfirm: (ids) => {
              return mutateBatchDelete({ ids: ids.join(',') });
            },
          }}
        />
      </Flex>
    );
  }, [
    reload,
    tableRef,
    mutateBatchEnable,
    mutateBatchDisable,
    mutateBatchDelete,
  ]);

  return (
    <BizTable
      table={{
        id: '1730776171',
        columns,
        tableRef,
        rowSelection: { type: 'checkbox' },
        rowKey: 'id',
        wrapperClassName: 'px-sm',
      }}
      search={{ searchColumns }}
      requestConfig={{
        api: financeSettleTypeConfigPageQuery,
      }}
      toolbar={{ left: leftToolbar }}
    />
  );
};

export default FinanceSettleScreen;
