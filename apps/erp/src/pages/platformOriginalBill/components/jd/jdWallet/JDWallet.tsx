import { authIdsMap } from '@/constants/authIds';
import {
  platformBillSubType,
  PlatformBillType,
  summaryData,
} from '@/pages/platformOriginalBill/constants';
import { useAfterDownloadBillRefresh } from '@/pages/platformOriginalBill/hooks/useAfterDownloadBillRefresh';
import { Space } from '@slt/base-ui';
import { formatDateAndTime, type CommonRecord } from '@slt/base-utils';
import {
  BizTable,
  ExportBusinessType,
  ImportBusinessType,
  type BizTableRef,
} from '@slt/biz-ui';
import {
  stockPlatformBillJdWalletSearch,
  stockPlatformBillStatisticsAmount,
  type StockPlatformBillJdWalletSearchDTO,
} from '@slt/services';
import dayjs from 'dayjs';
import { useMemo, useRef } from 'react';
import { BatchAddRemark } from '../../BatchAddRemark';
import { BillPullInstructions } from '../../BillPullInstructions';
import { DelBill } from '../../DelBill';
import { ImportBillButton } from '../../ImportBillButton';
import { ManuallyDownloadBillsModal } from '../../ManuallyDownloadBillsModal';
import PlatformBillLogModal from '../../PlatformBillLogModal';
import { useColumns } from './useColumns';

export const JDWallet = () => {
  const { columns, searchColumns, commonBeforeSearchData } = useColumns();

  const tableRef =
    useRef<BizTableRef<StockPlatformBillJdWalletSearchDTO>>(null);
  const searchParamsRef = useRef<CommonRecord>({});

  useAfterDownloadBillRefresh(tableRef);

  const leftToolBar = useMemo(() => {
    return (
      <Space>
        <ManuallyDownloadBillsModal />
        <ImportBillButton />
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
        api: stockPlatformBillJdWalletSearch,
        onBeforeRequest: (params) => {
          searchParamsRef.current = params;
        },
        beforeData: {
          beforeLabelInValueKeys: ['categoryIdList'],
          beforeSearchData: commonBeforeSearchData,
        },
      }}
      table={{
        id: 'jdWallet',
        columns,
        tableRef,
        rowKey: 'id',
        rowSelection: {
          type: 'checkbox',
        },
      }}
      exportConfig={{
        businessType: ExportBusinessType.京东钱包账单导出,
        authId: authIdsMap.platformOriginalBill.export,
      }}
      summaryExtraParams={{
        type: PlatformBillType.京东账单,
        subType: platformBillSubType.京东钱包,
      }}
      summaryApi={stockPlatformBillStatisticsAmount}
      summaryData={summaryData}
      toolbar={{
        left: leftToolBar,
      }}
    />
  );
};
