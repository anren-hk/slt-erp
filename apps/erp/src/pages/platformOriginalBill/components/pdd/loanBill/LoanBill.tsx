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
  stockPlatformBillPddBillSearch,
  stockPlatformBillStatisticsAmount,
  type StockPlatformBillPddBillSearchDTO,
} from '@slt/services';
import dayjs from 'dayjs';
import { useMemo, useRef } from 'react';
import { BatchAddRemark } from '../../BatchAddRemark';
import { ImportBillButton } from '../../ImportBillButton';
import PlatformBillLogModal from '../../PlatformBillLogModal';
import { useColumns } from './useColumns';
import { useAfterDownloadBillRefresh } from '@/pages/platformOriginalBill/hooks/useAfterDownloadBillRefresh';
import { DelBill } from '../../DelBill';

export const LoanBill = () => {
  const { columns, searchColumns, commonBeforeSearchData } = useColumns();
  const tableRef = useRef<BizTableRef<StockPlatformBillPddBillSearchDTO>>(null);
  const searchParamsRef = useRef<CommonRecord>({});

  useAfterDownloadBillRefresh(tableRef);

  const leftToolBar = useMemo(() => {
    return (
      <Space>
        <ImportBillButton />
        <DelBill tableRef={tableRef} searchParamsRef={searchParamsRef} />
        <BatchAddRemark tableRef={tableRef} />
        <PlatformBillLogModal />
      </Space>
    );
  }, []);

  return (
    <BizTable
      search={{
        initialValues: {
          billDifferenceStatus: -1,
          occurrenceTimeStart: formatDateAndTime(
            dayjs().startOf('day').subtract(6, 'd'),
            'YMDStart',
          ),
          occurrenceTimeEnd: formatDateAndTime(dayjs().endOf('day'), 'YMDEnd'),
        },
        searchColumns,
      }}
      requestConfig={{
        api: stockPlatformBillPddBillSearch,
        onBeforeRequest: (params) => {
          searchParamsRef.current = params;
        },
        beforeData: {
          beforeLabelInValueKeys: ['categoryIdList'],
          beforeSearchData: commonBeforeSearchData,
        },
      }}
      table={{
        id: 'pddLoanBill',
        columns,
        tableRef,
        rowKey: 'id',
        rowSelection: {
          type: 'checkbox',
        },
      }}
      exportConfig={{
        businessType: ExportBusinessType.拼多多货款账单导出,
        authId: authIdsMap.platformOriginalBill.export,
      }}
      summaryExtraParams={{
        type: PlatformBillType.拼多多账单,
        subType: platformBillSubType.拼多多货款账单,
      }}
      summaryApi={stockPlatformBillStatisticsAmount}
      summaryData={summaryData}
      toolbar={{
        left: leftToolBar,
      }}
    />
  );
};
