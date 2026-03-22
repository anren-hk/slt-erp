import { authIdsMap } from '@/constants/authIds';
import {
  platformBillSubType,
  PlatformBillType,
  summaryData,
} from '@/pages/platformOriginalBill/constants';
import { useAfterDownloadBillRefresh } from '@/pages/platformOriginalBill/hooks/useAfterDownloadBillRefresh';
import { Space } from '@slt/base-ui';
import { formatDateAndTime, type CommonRecord } from '@slt/base-utils';
import { BizTable, ExportBusinessType, type BizTableRef } from '@slt/biz-ui';
import {
  stockPlatformBillDyBillSearch,
  stockPlatformBillStatisticsAmount,
  type StockPlatformBillDyBillSearchDTO,
} from '@slt/services';
import dayjs from 'dayjs';
import { useMemo, useRef } from 'react';
import { BatchAddRemark } from '../../BatchAddRemark';
import { BillPullInstructions } from '../../BillPullInstructions';
import { ManuallyDownloadBillsModal } from '../../ManuallyDownloadBillsModal';
import PlatformBillLogModal from '../../PlatformBillLogModal';
import { useColumns } from './useColumns';
import { DelBill } from '../../DelBill';

export const CashFlow = () => {
  const { columns, searchColumns, commonBeforeSearchData } = useColumns();
  const tableRef = useRef<BizTableRef<StockPlatformBillDyBillSearchDTO>>(null);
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
        api: stockPlatformBillDyBillSearch,
        onBeforeRequest: (params) => {
          searchParamsRef.current = params;
        },
        beforeData: {
          beforeLabelInValueKeys: ['categoryIdList'],
          beforeSearchData: commonBeforeSearchData,
        },
      }}
      table={{
        id: 'douyinCashFlow',
        columns,
        tableRef,
        rowKey: 'id',
        rowSelection: {
          type: 'checkbox',
        },
      }}
      exportConfig={{
        businessType: ExportBusinessType.抖音资金流水账单导出,
        authId: authIdsMap.platformOriginalBill.export,
      }}
      summaryExtraParams={{
        type: PlatformBillType.抖音账单,
        subType: platformBillSubType.抖音资金流水,
      }}
      summaryApi={stockPlatformBillStatisticsAmount}
      summaryData={summaryData}
      toolbar={{
        left: leftToolBar,
      }}
    />
  );
};
