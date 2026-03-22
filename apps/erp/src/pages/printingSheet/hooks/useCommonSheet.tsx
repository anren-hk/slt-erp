import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { type CommonSheetProps } from '../types';
import type { BizTableRef } from '@slt/biz-ui';
import { type CommonRecord } from '@slt/base-utils';
import { useColumns } from './useColumns';
import { useTabRefresh } from '@/hooks/useTabRefresh';
import { useMutation } from '@slt/net-query';
import {
  billPrintingBillDetail,
  type BillPrintingBillDetailResponse,
  type PrintingBillVO,
} from '@slt/services';
import {
  DEFAULT_AMOUNT,
  DEFAULT_COUNT,
  getDateTimeRangesMap,
} from '@slt/utils';
import dayjs from 'dayjs';
import { useTabSearch } from '@/store/system';

/**
 * @Desc: 获取列表所需相关数据
 */
export const useCommonSheet = (options: CommonSheetProps) => {
  const { sheetType } = options;
  const tableRef = useRef<BizTableRef<PrintingBillVO>>(null);
  const [selectedRow, setSelectedRow] = useState<PrintingBillVO>();
  const [tabsData, setTabsData] = useState<BillPrintingBillDetailResponse>();
  const { searchColumns, columns } = useColumns({
    sheetType,
    tableRef,
  });
  const [summaryData, setSummaryData] = useState<CommonRecord>();
  const { tabSearch } = useTabSearch();

  const { mutate: mutatePrintingBillDetail } = useMutation(
    billPrintingBillDetail,
  );

  useTabRefresh({
    refreshFunc: () => {
      tableRef.current?.reload();
    },
  });

  const beforeListData = useCallback(
    (dataSource: PrintingBillVO[], pageVO: unknown, allData: CommonRecord) => {
      const {
        page,
        /** 实际采购成本 */
        totalActualCostAmount = DEFAULT_AMOUNT,
        /** 已发货数量 */
        totalDeliveryQty = DEFAULT_COUNT,
        /** 报价金额 */
        totalOfferAmount = DEFAULT_AMOUNT,
        /** 印刷数量 */
        totalQty = DEFAULT_COUNT,
        /** 已收货数量 */
        totalReceivedQty = DEFAULT_COUNT,
        /** 待(未)收货数量 */
        totalWaitReceiveQty = DEFAULT_COUNT,
        /** 待(未)发货数量 */
        totalWaitDeliveryQty = DEFAULT_COUNT,
      } = allData;
      setSummaryData({
        actualCostAmount: totalActualCostAmount,
        actualSalesAmount: totalActualCostAmount,
        deliveryQty: totalDeliveryQty,
        offerAmount: totalOfferAmount,
        qty: totalQty,
        receivedQty: totalReceivedQty,
        waitReceiveQty: totalWaitReceiveQty,
        waitDeliveryQty: totalWaitDeliveryQty,
      });

      const { list } = page;
      if (list?.length) {
        setSelectedRow(list[0]);
      } else {
        setSelectedRow(undefined);
      }
      return dataSource;
    },
    [],
  );

  useEffect(() => {
    if (selectedRow) {
      mutatePrintingBillDetail({ id: selectedRow.id }).then((res) => {
        if (res.success) {
          setTabsData(res.data);
        }
      });
    } else {
      setTabsData(undefined);
    }
  }, [mutatePrintingBillDetail, selectedRow]);

  const searchInitialValues = useMemo(() => {
    const values: CommonRecord = {
      billDateTime: getDateTimeRangesMap().last7Days,
      billDateTimeStart: getDateTimeRangesMap().last7Days[0].format(
        'YYYY-MM-DD HH:mm:ss',
      ),
      billDateTimeEnd: getDateTimeRangesMap().last7Days[1].format(
        'YYYY-MM-DD HH:mm:ss',
      ),
    };
    if (tabSearch) {
      return {
        ...values,
        ...tabSearch,
      };
    }
    return values;
  }, [tabSearch]);

  return {
    tableRef,
    searchColumns,
    columns,
    searchInitialValues,
    beforeListData,
    selectedRow,
    tabsData,
    summaryData,
    setSelectedRow,
  };
};
