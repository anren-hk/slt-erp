/**
 * 单据收付款统计页面
 */

import { BizTable, ExportBusinessType } from '@slt/biz-ui';
import { useBillReceiptPaymentLogic } from './hooks/useBillReceiptPaymentLogic';
import SettlementDetailModal from './components/SettlementDetailModal/SettlementDetailModal';
import type { BillReceiptPaymentStatisticsDTO } from '@slt/services';
import { financeBillReceiptPaymentStatisticsPage } from '@slt/services';
import type { QueryFormValues } from './types';
import { authIdsMap } from '@/constants/authIds';
import { useState } from 'react';

const BillReceiptPaymentStatistics = () => {
  const {
    form,
    initialValues,
    tableRef,
    searchColumns,
    columns,
    beforeSearchData,
    settlementDetailVisible,
    settlementBillInfo,
    hideSettlementDetail,
  } = useBillReceiptPaymentLogic();
  const [statisticsData, setStatisticsData] = useState<{
    arrearsAmount: number;
    receivableAmount: number;
    receivedAmount: number;
  }>();
  return (
    <>
      <BizTable<BillReceiptPaymentStatisticsDTO, QueryFormValues>
        requestConfig={{
          api: financeBillReceiptPaymentStatisticsPage(),
          needHandleBatchQuery: false,
          beforeData: {
            beforeSearchData,
            beforeListData: (
              v,
              _,
              responseAllData: {
                arrearsAmountTotal: number;
                receivableAmountTotal: number;
                receivedAmountTotal: number;
              },
            ) => {
              const {
                arrearsAmountTotal,
                receivableAmountTotal,
                receivedAmountTotal,
              } = responseAllData;
              setStatisticsData({
                arrearsAmount: arrearsAmountTotal,
                receivableAmount: receivableAmountTotal,
                receivedAmount: receivedAmountTotal,
              });
              return v;
            },
          },
        }}
        search={{
          searchColumns,
          form,
          initialValues,
        }}
        exportConfig={{
          businessType: ExportBusinessType.单据收付款统计导出,
          authId: authIdsMap.billReceiptPaymentStatistics?.export,
        }}
        summaryData={statisticsData}
        table={{
          id: 'billReceiptPaymentStatistics',
          rowKey: 'id',
          tableRef,
          columns,
          rowSelection: false,
        }}
      />

      {/* 结算详情弹窗 */}
      <SettlementDetailModal
        visible={settlementDetailVisible}
        onClose={hideSettlementDetail}
        billInfo={settlementBillInfo}
      />
    </>
  );
};

export default BillReceiptPaymentStatistics;
