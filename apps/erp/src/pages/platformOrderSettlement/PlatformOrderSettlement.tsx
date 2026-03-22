import { Button, Flex } from '@slt/base-ui';
import { BizTable, ExportBusinessType } from '@slt/biz-ui';
import { stockPlatformStatementPageData } from '@slt/services';
import { useMemo } from 'react';
import { getColumns, getSearchColumns } from './columns';
import { StatisticsInfo } from './components/statisticsInfo/StatisticsInfo';
import { usePlatformOrderSettlement } from './usePlatformOrderSettlement';
import { BatchAddCustomRemark } from './components/batchAddCustomRemark/BatchAddCustomRemark';
import { DifferencesRangeSetModal } from './components/differencesRangeSetModal/DifferencesRangeSetModal';
import { ReconciliationRulesSetModal } from './components/reconciliationRulesSetModal/ReconciliationRulesSetModal';
import { authIdsMap } from '@/constants/authIds';
import { ReconciliationInstructionsModal } from './components/reconciliationInstructionsModal/ReconciliationInstructionsModal';
import { TradeStatusEnum } from './data';
import { retainNumberTwoDecimalV2 } from '@slt/base-utils';

/** 平台订单对账及核销 */
const PlatformOrderSettlement = () => {
  const {
    tableRef,
    rulesSetModalRef,
    refreshTime,
    statisticsInfo,
    handleQueryStatisticsInfo,
    handleShowRulesSetModal,
    handleReconciliation,
    handleBatchReconciliation,
    handleFulfillment,
    handleBatchFulfillment,
  } = usePlatformOrderSettlement();

  const searchColumns = useMemo(() => getSearchColumns(), []);

  const columns = useMemo(
    () => getColumns({ handleReconciliation, handleFulfillment }),
    [handleReconciliation, handleFulfillment],
  );

  const totalAmount = useMemo(() => {
    const { orderAmount, afterSaleAmount } = statisticsInfo || {};
    const newOrderAmount = Number(orderAmount) || 0;
    const newAfterSaleAmount = Number(afterSaleAmount) || 0;
    return retainNumberTwoDecimalV2(newOrderAmount + newAfterSaleAmount);
  }, [statisticsInfo]);

  return (
    <Flex vertical className="h-full w-full">
      <BizTable
        table={{
          id: '1765159495304',
          columns,
          tableRef,
          rowSelection: { type: 'checkbox' },
          rowKey: 'id',
          wrapperClassName: 'px-sm',
        }}
        search={{
          searchColumns,
          initialValues: { tradeStatusList: [TradeStatusEnum.交易完成] },
        }}
        requestConfig={{
          api: stockPlatformStatementPageData,
          beforeData: {
            beforeSearchData: (params) => {
              void handleQueryStatisticsInfo(params);
              return params;
            },
          },
        }}
        exportConfig={{
          businessType: ExportBusinessType.平台订单对账及核销导出,
          authId: authIdsMap.platformOrderSettlement.export,
        }}
        toolbar={{
          top: (
            <StatisticsInfo
              settleStatisticsInfo={statisticsInfo}
              refreshTime={refreshTime}
            />
          ),
          left: (
            <Flex gap={8}>
              <Button
                authId={authIdsMap.platformOrderSettlement.reconciliation}
                onClick={handleBatchReconciliation}
              >
                手工对账
              </Button>
              <Button
                authId={authIdsMap.platformOrderSettlement.fulfillment}
                onClick={handleBatchFulfillment}
              >
                手工核销
              </Button>
              <BatchAddCustomRemark tableRef={tableRef} />
              <DifferencesRangeSetModal tableRef={tableRef} />
              <ReconciliationRulesSetModal
                ref={rulesSetModalRef}
                tableRef={tableRef}
              />
              <ReconciliationInstructionsModal
                onShowRulesSetModal={handleShowRulesSetModal}
              />
            </Flex>
          ),
        }}
        summaryData={{
          amount: totalAmount,
          billAmount: statisticsInfo?.billAmount ?? '0.00',
          writeOffAmount: statisticsInfo?.writeOffAmount ?? '0.00',
        }}
      />
    </Flex>
  );
};

export default PlatformOrderSettlement;
