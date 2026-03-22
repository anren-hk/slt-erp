import { BizTable } from '@slt/biz-ui';
import { fundFinanceEasyInvestPageRepayPlan } from '@slt/services';
import { useMemo } from 'react';
import { symbols } from '@slt/base-utils';
import { Button, Flex, RedoOutlined, Typography } from '@slt/base-ui';
import { PaymentConfirmTipsModal } from '../paymentConfirmTipsModal/PaymentConfirmTipsModal';
import {
  useRepaymentBillTable,
  type RepaymentBillTableProps,
} from './useRepaymentBillTable';
import { getColumns, RepayStatus } from './data';

export const RepaymentBillTable = (props: RepaymentBillTableProps) => {
  const {
    tableId,
    tipsModalRef,
    tableRef,
    extraParams,
    statisticInfo,
    totalRemainAmount,
    setSelectedRows,
    handleReload,
    handleQueryStatistics,
    handleClickRepayment,
  } = useRepaymentBillTable(props);

  const columns = useMemo(
    () => getColumns({ onReload: handleReload }),
    [handleReload],
  );

  return (
    <>
      <BizTable
        search={false}
        table={{
          id: tableId,
          rowKey: 'id',
          columns,
          tableRef,
          rowSelection: {
            type: 'checkbox',
            onChange: (_, rows) => setSelectedRows(rows),
            getCheckboxProps: ({ repayStatus }) => ({
              disabled: repayStatus === RepayStatus['已还款'],
            }),
          },
        }}
        requestConfig={{
          extraParams,
          api: fundFinanceEasyInvestPageRepayPlan,
          beforeData: {
            beforeSearchData: (params) => {
              void handleQueryStatistics(params);
              return params;
            },
          },
        }}
        renderTotalExtraNode={() => (
          <Typography.Text className="pl-xs">
            选中账单待还总额：
            <Typography.Text type="danger">
              {symbols.yuan}
              {totalRemainAmount}
            </Typography.Text>
          </Typography.Text>
        )}
        toolbar={{
          left: (
            <Flex align="center" gap={16}>
              <Button type="primary" onClick={handleClickRepayment}>
                立即还款
              </Button>
              <Flex align="center" gap={12}>
                <Typography.Text>
                  <Typography.Text className="text-base">
                    全部待还账单（笔）：
                  </Typography.Text>
                  <Typography.Text className="text-[20px] font-strong text-blue">
                    {statisticInfo?.totalCount || 0}
                  </Typography.Text>
                </Typography.Text>
                <Typography.Text>
                  <Typography.Text className="text-base">
                    待还总额：
                  </Typography.Text>
                  <Typography.Text className="text-[20px] font-strong text-red">
                    {symbols.yuan}
                    {statisticInfo?.totalAmount || '0.00'}
                  </Typography.Text>
                </Typography.Text>
                <Typography.Link className="text-base" onClick={handleReload}>
                  <RedoOutlined />
                </Typography.Link>
              </Flex>
            </Flex>
          ),
        }}
      />
      <PaymentConfirmTipsModal ref={tipsModalRef} onReload={handleReload} />
    </>
  );
};
