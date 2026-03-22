import { BizTable, type BizTableRef } from '@slt/biz-ui';
import {
  fundFinanceEasyInvestPageApplyRecord,
  type FinanceEasyInvestPageApplyRecordDTO,
} from '@slt/services';
import { getColumns } from './data';
import { useCallback, useMemo, useRef } from 'react';
import { Flex, RedoOutlined, Typography } from '@slt/base-ui';

/** 易投流-借款订单 */
export const LoanOrderList = () => {
  const tableRef =
    useRef<BizTableRef<FinanceEasyInvestPageApplyRecordDTO>>(null);

  const handleReload = useCallback(() => {
    tableRef.current?.reload();
  }, []);

  const columns = useMemo(
    () => getColumns({ onReload: handleReload }),
    [handleReload],
  );

  return (
    <BizTable
      search={false}
      table={{
        id: '1763198494129',
        rowKey: 'id',
        columns,
        tableRef,
        rowSelection: false,
      }}
      requestConfig={{
        api: fundFinanceEasyInvestPageApplyRecord,
      }}
      toolbar={{
        right: (
          <Flex align="center" gap={12}>
            <Typography.Link className="text-base" onClick={handleReload}>
              <RedoOutlined />
            </Typography.Link>
          </Flex>
        ),
      }}
    />
  );
};
