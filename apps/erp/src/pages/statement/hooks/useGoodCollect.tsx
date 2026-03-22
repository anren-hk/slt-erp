import type { BizTableRef } from '@slt/biz-ui';
import {
  type GoodsReceivableCollectVO,
  type GoodsReceivableCollectVOSummary,
} from '@slt/services';
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type MutableRefObject,
} from 'react';
import { StatementTypeEnum, type GoodTabCommonProps } from '../types';
import type { CommonRecord } from '@slt/base-utils';
import { useGoodCollectColumns } from './useGoodCollectColumns';
import { getGoodsCollectSummary } from '../utils';
import { useTabRefresh } from '@/hooks/useTabRefresh';
import { useStatementDetailContextContext } from '../utils/PageContext';
import {
  type BillTypeDataValue,
  type CommonSelectEnumString,
} from '@slt/utils';
import { getBillTypeOptions } from '@/utils/bill';

/** 对账单详情——商品应收/付——商品汇总 */
export const useGoodCollect = (options: GoodTabCommonProps) => {
  const { type, infoType, getHeaderStatistics } = options;

  const tableRef = useRef<BizTableRef<GoodsReceivableCollectVO> | null>(null);
  const [summaryData, setSummaryData] = useState<CommonRecord>();
  const { billId, refreshTableRef, billInfoData } =
    useStatementDetailContextContext();
  const [businessTypes, setBusinessTypes] = useState<CommonSelectEnumString[]>(
    [],
  );

  const billTypeOptions: BillTypeDataValue[] = useMemo(() => {
    const billNameList =
      type === StatementTypeEnum.客户
        ? ['销售出库单', '销售退货单']
        : ['采购入库单', '采购退货单', '销售出库单', '销售退货单'];
    return getBillTypeOptions(billNameList);
  }, [type]);

  const { searchColumns, columns } = useGoodCollectColumns({
    tenantId: billInfoData?.tenantId,
    type,
    infoType,
    billTypeOptions,
    businessTypes,
    setBusinessTypes,
  });

  useTabRefresh({
    refreshFunc: () => {
      tableRef.current?.reload();
    },
  });

  useEffect(() => {
    refreshTableRef.current =
      tableRef as MutableRefObject<BizTableRef<CommonRecord> | null>;
  }, [refreshTableRef, tableRef]);

  const beforeListData = (
    data: GoodsReceivableCollectVO[],
    pageVO: unknown,
    responseAllData: CommonRecord | CommonRecord[],
  ) => {
    const summary = getGoodsCollectSummary(
      responseAllData as GoodsReceivableCollectVOSummary,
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
    getHeaderStatistics,
    beforeListData,
  };
};
