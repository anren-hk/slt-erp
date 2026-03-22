import { authIdsMap } from '@/constants/authIds';
import { Space } from '@slt/base-ui';
import { formatDateAndTime, type CommonRecord } from '@slt/base-utils';
import { BizTable, ExportBusinessType, type BizTableRef } from '@slt/biz-ui';
import {
  stockPlatformBillOtherSearch,
  stockPlatformBillStatisticsAmount,
  type StockPlatformBillOtherSearchDTO,
} from '@slt/services';
import dayjs from 'dayjs';
import { useEffect, useMemo, useRef } from 'react';
import {
  platformBillSubType,
  PlatformBillType,
  summaryData,
} from '../../constants';
import { BatchAddRemark } from '../BatchAddRemark';
import { ImportBillButton } from '../ImportBillButton';
import PlatformBillLogModal from '../PlatformBillLogModal';
import { useColumns } from './useColumns';
import { useAfterDownloadBillRefresh } from '@/pages/platformOriginalBill/hooks/useAfterDownloadBillRefresh';
import { DelBill } from '../DelBill';
import { usePlatformBillContext } from '../context/PlatformBillContext';

export const OtherBill = () => {
  const { columns, searchColumns, commonBeforeSearchData } = useColumns();
  const tableRef = useRef<BizTableRef<StockPlatformBillOtherSearchDTO>>(null);
  const searchParamsRef = useRef<CommonRecord>({});

  const { updatePlatform } = usePlatformBillContext();

  useAfterDownloadBillRefresh(tableRef);

  // 组件挂载时更新 Context（OtherBill 没有子 tabs）
  useEffect(() => {
    updatePlatform(
      PlatformBillType.其他平台账单,
      platformBillSubType.其他平台账单,
    );
  }, [updatePlatform]);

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
        api: stockPlatformBillOtherSearch,
        onBeforeRequest: (params) => {
          searchParamsRef.current = params;
        },
        beforeData: {
          beforeSearchData: commonBeforeSearchData,
        },
      }}
      table={{
        id: 'otherBill',
        columns,
        tableRef,
        rowKey: 'id',
        rowSelection: {
          type: 'checkbox',
        },
      }}
      exportConfig={{
        businessType: ExportBusinessType.其他平台账单导出,
        authId: authIdsMap.platformOriginalBill.export,
      }}
      summaryExtraParams={{
        type: PlatformBillType.其他平台账单,
        subType: platformBillSubType.其他平台账单,
      }}
      summaryApi={stockPlatformBillStatisticsAmount}
      summaryData={summaryData}
      toolbar={{
        left: leftToolBar,
      }}
    />
  );
};
