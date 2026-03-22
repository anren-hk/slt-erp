import type { BizTableRef } from '@slt/biz-ui';
import {
  type GoodsReceivableQuery,
  type GoodsReceivableVO,
  type GoodsReceivableVOSummary,
} from '@slt/services';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { StatementTypeEnum, type GoodTabCommonProps } from '../types';
import type { CommonRecord } from '@slt/base-utils';
import {
  type BillTypeDataValue,
  type CommonSelectEnumString,
} from '@slt/utils';
import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import { useGoodBillDetailColumns } from './useGoodBillDetailColumns';
import { useStatementDetailContextContext } from '../utils/PageContext';
import { getGoodBillDetailSummary } from '../utils';
import { getBillTypeOptions } from '@/utils/bill';
import { useTabRefresh } from '@/hooks/useTabRefresh';

/** 对账单详情——商品应收/付——商品销售/采购及退货明细 */
export const useGoodBillDetail = (options: GoodTabCommonProps) => {
  const { type, infoType, getHeaderStatistics } = options;
  const { openBillDetailTabByBillType, openTab } = useOpenTab();
  const { billId, containReceiverInfo, refreshTableRef } =
    useStatementDetailContextContext();

  const tableRef = useRef<BizTableRef<GoodsReceivableVO> | null>(null);
  const [summaryData, setSummaryData] = useState<CommonRecord>();
  const [businessTypes, setBusinessTypes] = useState<CommonSelectEnumString[]>(
    [],
  );
  const [sourceTypes, setSourceTypes] = useState<CommonSelectEnumString[]>([]);
  const [queryParams, setQueryParams] = useState<GoodsReceivableQuery>();

  useTabRefresh({
    refreshFunc: () => {
      tableRef.current?.reload();
    },
  });

  useEffect(() => {
    refreshTableRef.current = tableRef;
  }, [refreshTableRef, tableRef]);

  const billTypeOptions: BillTypeDataValue[] = useMemo(() => {
    const billNameList =
      type === StatementTypeEnum.客户
        ? ['销售出库单', '销售退货单']
        : ['采购入库单', '采购退货单', '销售出库单', '销售退货单'];
    return getBillTypeOptions(billNameList);
  }, [type]);

  const handleToBillDetail = useCallback(
    (record: GoodsReceivableVO) => {
      const { billType, billId } = record;
      if (billType && billId) {
        openBillDetailTabByBillType(billId, billType);
      }
    },
    [openBillDetailTabByBillType],
  );

  const handleToReturnBillDetail = useCallback(
    (record: GoodsReceivableVO) => {
      const { relatedAfterSaleId } = record;
      if (!relatedAfterSaleId) {
        return;
      }

      openTab(routerMap.salesReturnedDetail.route, {
        search: { id: relatedAfterSaleId },
      });
    },
    [openTab],
  );

  /** 跳转收款单/付款单列表 */
  const handleToBillList = useCallback(
    (receiveBillNo: string, billNo?: string) => {
      const route =
        type === StatementTypeEnum.客户
          ? routerMap.receivedBill.route
          : routerMap.payBillList.route;

      openTab(route, {
        tabSearch: {
          billDateTime: [],
          billNoList: [receiveBillNo],
          settleBillNo: billNo,
        },
      });
    },
    [type, openTab],
  );

  const { searchColumns, columns } = useGoodBillDetailColumns({
    billId,
    type,
    businessTypes,
    sourceTypes,
    setSourceTypes,
    setBusinessTypes,
    billTypeOptions,
    handleToBillDetail,
    handleToReturnBillDetail,
    infoType,
    containReceiverInfo,
    handleToBillList,
  });

  const beforeSearchData = (data: GoodsReceivableQuery) => {
    const { sourceTypeList } = data;
    if (sourceTypeList) {
      data.sourceTypeList = Array.isArray(sourceTypeList)
        ? sourceTypeList
        : [sourceTypeList];
    }

    setQueryParams(data);
    return data;
  };

  const beforeListData = (
    data: GoodsReceivableVO[],
    pageVO: unknown,
    responseAllData: CommonRecord | CommonRecord[],
  ) => {
    const summary = getGoodBillDetailSummary(
      responseAllData as GoodsReceivableVOSummary,
    );
    setSummaryData(summary);
    return data;
  };

  return {
    billId,
    type,
    infoType,
    tableRef,
    summaryData,
    searchColumns,
    columns,
    billTypeOptions,
    queryParams,
    getHeaderStatistics,
    beforeSearchData,
    beforeListData,
  };
};
