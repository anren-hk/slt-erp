import type { BizTableRef } from '@slt/biz-ui';
import {
  type OtherReceivableQuery,
  type OtherReceivableStatisticsVO,
  type OtherReceivableVO,
  type OtherReceivableVOSummary,
} from '@slt/services';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  StatementTypeEnum,
  type StatementInfoType,
  type StatementType,
} from '../types';
import type { CommonRecord } from '@slt/base-utils';
import { getGoodOtherSummary, transformOtherResponseData } from '../utils';
import {
  type BillTypeDataValue,
  type CommonSelectEnumString,
} from '@slt/utils';
import { useOpenTab } from '@/hooks/useOpenTab';
import { useOtherInfoColumns } from './useOtherInfoColumns';
import { useStatementDetailContextContext } from '../utils/PageContext';
import { getBillTypeOptions } from '@/utils/bill';
import type { StatisticsItemProps } from '@/components/biz/StatisticsItem';
import { useTabRefresh } from '@/hooks/useTabRefresh';
import { routerMap } from '@/router/routerMap';

type UseOtherInfoOptions = {
  type: StatementType;
  /** 对账单信息类型：1、详情，2、分享 */
  infoType: StatementInfoType;
};

/** 对账单详情——其他应收/应付及调账 */
export const useOtherInfo = (options: UseOtherInfoOptions) => {
  const { type, infoType } = options;
  const { openBillDetailTabByBillType, openTab } = useOpenTab();
  const { billId, refreshTableRef } = useStatementDetailContextContext();

  const tableRef = useRef<BizTableRef<OtherReceivableVO>>(null);
  // 表头统计信息
  const [headerStatistics, setHeaderStatistics] = useState<
    StatisticsItemProps[]
  >([]);
  const [summaryData, setSummaryData] = useState<CommonRecord>();
  const [businessTypes, setBusinessTypes] = useState<CommonSelectEnumString[]>(
    [],
  );
  const [sourceTypes, setSourceTypes] = useState<CommonSelectEnumString[]>([]);
  const [queryParams, setQueryParams] = useState<OtherReceivableQuery>();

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
        ? ['其他收入单', '费用单', '期初应收单', '调账单']
        : ['其他收入单', '费用单', '期初应付单', '调账单'];
    return getBillTypeOptions(billNameList);
  }, [type]);

  const handleToBillDetail = useCallback(
    (record: OtherReceivableVO) => {
      const { billType, billId } = record;
      if (billType && billId) {
        openBillDetailTabByBillType(billId, billType);
      }
    },
    [openBillDetailTabByBillType],
  );
  /** 跳转收款单/付款单列表 */
  const handleToBillList = useCallback(
    (receiveBillNo: string, billNo?: string) => {
      const route =
        type === StatementTypeEnum.客户
          ? routerMap.receivedBill.route
          : routerMap.payBillList.route;

      openTab(route, {
        // search: {
        //   billNo: receiveBillNo,
        // },
        tabSearch: {
          billDateTime: [],
          billNoList: [receiveBillNo],
          settleBillNo: billNo,
        },
      });
    },
    [type, openTab],
  );

  const { searchColumns, columns } = useOtherInfoColumns({
    billId,
    type,
    businessTypes,
    sourceTypes,
    setSourceTypes,
    setBusinessTypes,
    billTypeOptions,
    handleToBillDetail,
    infoType,
    handleToBillList,
  });

  const beforeSearchData = (data: OtherReceivableQuery) => {
    const { sourceTypes } = data;
    if (sourceTypes) {
      data.sourceTypes = Array.isArray(sourceTypes)
        ? sourceTypes
        : [sourceTypes];
    }

    setQueryParams(data);
    return data;
  };

  const beforeListData = (
    data: OtherReceivableVO[],
    pageVO: unknown,
    responseAllData: CommonRecord | CommonRecord[],
  ) => {
    const newHeaderStatistics = transformOtherResponseData(
      responseAllData as OtherReceivableStatisticsVO,
      type,
    );
    setHeaderStatistics(newHeaderStatistics);
    const summary = getGoodOtherSummary(
      responseAllData as OtherReceivableVOSummary,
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
    headerStatistics,
    billTypeOptions,
    queryParams,
    beforeListData,
    beforeSearchData,
  };
};
