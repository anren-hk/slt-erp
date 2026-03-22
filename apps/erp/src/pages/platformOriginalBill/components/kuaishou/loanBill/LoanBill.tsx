import { authIdsMap } from '@/constants/authIds';
import {
  platformBillSubType,
  PlatformBillType,
  summaryData,
} from '@/pages/platformOriginalBill/constants';
import { Space } from '@slt/base-ui';
import { formatDateAndTime, type CommonRecord } from '@slt/base-utils';
import { BizTable, ExportBusinessType, type BizTableRef } from '@slt/biz-ui';
import {
  stockPlatformBillKsGoodsPaymentSearch,
  stockPlatformBillStatisticsAmount,
  type StockPlatformBillKsGoodsPaymentSearchDTO,
} from '@slt/services';
import dayjs from 'dayjs';
import { useMemo, useRef } from 'react';
import { BatchAddRemark } from '../../BatchAddRemark';
import { BillPullInstructions } from '../../BillPullInstructions';
import { ManuallyDownloadBillsModal } from '../../ManuallyDownloadBillsModal';
import PlatformBillLogModal from '../../PlatformBillLogModal';
import { useColumns } from './useColumns';
import { useAfterDownloadBillRefresh } from '@/pages/platformOriginalBill/hooks/useAfterDownloadBillRefresh';
import { DelBill } from '../../DelBill';

export const LoanBill = () => {
  const { columns, searchColumns, commonBeforeSearchData } = useColumns();
  const tableRef =
    useRef<BizTableRef<StockPlatformBillKsGoodsPaymentSearchDTO>>(null);
  const searchParamsRef = useRef<CommonRecord>({});

  useAfterDownloadBillRefresh(tableRef);

  const leftToolBar = useMemo(() => {
    return (
      <Space>
        <ManuallyDownloadBillsModal />
        <DelBill tableRef={tableRef} searchParamsRef={searchParamsRef} />
        <BatchAddRemark tableRef={tableRef} />
        <BillPullInstructions />
        <PlatformBillLogModal />
      </Space>
    );
  }, []);

  return (
    <BizTable
      search={{
        initialValues: {
          billDifferenceStatus: -1,
          settlementTimeStart: formatDateAndTime(
            dayjs().startOf('day').subtract(6, 'd'),
            'YMDStart',
          ),
          settlementTimeEnd: formatDateAndTime(dayjs().endOf('day'), 'YMDEnd'),
        },
        searchColumns,
      }}
      requestConfig={{
        api: stockPlatformBillKsGoodsPaymentSearch,
        onBeforeRequest: (params) => {
          searchParamsRef.current = params;
        },
        beforeData: {
          beforeLabelInValueKeys: ['categoryIdList'],
          beforeSearchData: commonBeforeSearchData,
        },
      }}
      table={{
        id: 'loanBill',
        columns,
        tableRef,
        rowKey: 'id',
        rowSelection: {
          type: 'checkbox',
        },
      }}
      exportConfig={{
        businessType: ExportBusinessType.快手货款账单导出,
        authId: authIdsMap.platformOriginalBill.export,
      }}
      summaryExtraParams={{
        type: PlatformBillType.快手账单,
        subType: platformBillSubType.快手货款账单,
      }}
      summaryApi={stockPlatformBillStatisticsAmount}
      summaryData={summaryData}
      toolbar={{
        left: leftToolBar,
      }}
    />
  );
};
