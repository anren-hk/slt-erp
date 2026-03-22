import type { BizTableRef } from '@slt/biz-ui';
import {
  type GoodsReceivableWithDetailVO,
  type GoodsReceivableWithDetailVOSummary,
  type GoodsWithDetailQuery,
} from '@slt/services';
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type MutableRefObject,
} from 'react';
import { StatementTypeEnum, type GoodTabCommonProps } from '../types';
import type { CommonRecord } from '@slt/base-utils';
import { getGoodReturnDetailSummary } from '../utils';
import {
  type BillTypeDataValue,
  type CommonSelectEnumString,
} from '@slt/utils';
import { useGoodReturnDetailColumns } from './useGoodReturnDetailColumns';
import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import { useStatementDetailContextContext } from '../utils/PageContext';
import { getBillTypeOptions } from '@/utils/bill';
import { useTabRefresh } from '@/hooks/useTabRefresh';

/** 对账单详情——商品应收/付——商品销售/采购及退货明细 */
export const useGoodReturnDetail = (options: GoodTabCommonProps) => {
  const { type, infoType, getHeaderStatistics } = options;

  const { openBillDetailTabByBillType, openTab } = useOpenTab();
  const { billId, containReceiverInfo, refreshTableRef, billInfoData } =
    useStatementDetailContextContext();

  const tableRef = useRef<BizTableRef<GoodsReceivableWithDetailVO> | null>(
    null,
  );
  const [summaryData, setSummaryData] = useState<CommonRecord>();
  const [businessTypes, setBusinessTypes] = useState<CommonSelectEnumString[]>(
    [],
  );
  const [sourceTypes, setSourceTypes] = useState<CommonSelectEnumString[]>([]);
  const [queryParams, setQueryParams] = useState<GoodsWithDetailQuery>();

  useTabRefresh({
    refreshFunc: () => {
      tableRef.current?.reload();
    },
  });

  useEffect(() => {
    refreshTableRef.current =
      tableRef as MutableRefObject<BizTableRef<CommonRecord> | null>;
  }, [refreshTableRef, tableRef]);

  const billTypeOptions: BillTypeDataValue[] = useMemo(() => {
    const billNameList =
      type === StatementTypeEnum.客户
        ? ['销售出库单', '销售退货单']
        : ['采购入库单', '采购退货单', '销售出库单', '销售退货单'];
    return getBillTypeOptions(billNameList);
  }, [type]);

  const handleToBillDetail = useCallback(
    (record: GoodsReceivableWithDetailVO) => {
      const { billType, billId } = record;
      if (billType && billId) {
        openBillDetailTabByBillType(billId, billType);
      }
    },
    [openBillDetailTabByBillType],
  );

  const handleToReturnBillDetail = useCallback(
    (record: GoodsReceivableWithDetailVO) => {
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

  const { searchColumns, columns } = useGoodReturnDetailColumns({
    billId,
    tenantId: billInfoData?.tenantId,
    type,
    businessTypes,
    sourceTypes,
    setBusinessTypes,
    setSourceTypes,
    billTypeOptions,
    handleToBillDetail,
    handleToReturnBillDetail,
    infoType,
    containReceiverInfo,
    handleToBillList,
  });

  const beforeSearchData = (data: GoodsWithDetailQuery) => {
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
    data: GoodsReceivableWithDetailVO[],
    pageVO: unknown,
    responseAllData: CommonRecord | CommonRecord[],
  ) => {
    const summary = getGoodReturnDetailSummary(
      responseAllData as GoodsReceivableWithDetailVOSummary,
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
