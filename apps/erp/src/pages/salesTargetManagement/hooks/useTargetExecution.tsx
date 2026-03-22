import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AssessmentDimensionEnumObj,
  type StockSaleTargetExecuteDetailTable,
  type StockSaleTargetExecuteInfo,
} from '../types';
import {
  getColumnsByTypeSelect,
  getTargetExecuteSummaryData,
  handleFormatExecutionResData,
} from '../utils';
import { useTabSearchParams } from '@/store/system';
import { useMutation } from '@slt/net-query';
import {
  stockSalesTargetExecuteTotal,
  type CommonTableResultVO,
  type StockSaleTargetExecuteQueryVO,
} from '@slt/services';
import type { BizTableColumnType, BizTableRef } from '@slt/biz-ui';
import { type CommonRecord } from '@slt/base-utils';

export const useTargetExecution = () => {
  const searchParams = useTabSearchParams();
  const id = searchParams.get('targetExecutionId');
  const [targetExecutionInfo, setTargetExecutionInfo] =
    useState<StockSaleTargetExecuteInfo>();
  const { mutate: mutateStockSalesTargetExecuteTotal, isMutating: isLoading } =
    useMutation(stockSalesTargetExecuteTotal);
  const [expandedRowKeys, setExpandedRowKeys] = useState<string[]>([]);
  const tableRef = useRef<BizTableRef<StockSaleTargetExecuteDetailTable>>(null);
  const [summaryData, setSummaryData] = useState<CommonRecord>({});
  const [tableList, setTableList] = useState<
    StockSaleTargetExecuteDetailTable[]
  >([]);

  const getTargetExecutionInfo = useCallback(
    async (params: { salesTargetId: string }) => {
      const res = await mutateStockSalesTargetExecuteTotal(params);
      if (res.success && res.data) {
        const newData = handleFormatExecutionResData(res.data);
        setTargetExecutionInfo(newData);
      }
    },
    [mutateStockSalesTargetExecuteTotal],
  );

  useEffect(() => {
    if (id) {
      void getTargetExecutionInfo({
        salesTargetId: id,
      });
    }
  }, [id, getTargetExecutionInfo]);

  /** 不需要展示详情表格的情况 */
  const noShowDetailTable = useMemo(() => {
    if (!targetExecutionInfo) {
      return false;
    }

    const { assessDimension, decomposeDept, decomposeShop, decomposeMonth } =
      targetExecutionInfo || {};

    return (
      assessDimension === AssessmentDimensionEnumObj.公司 &&
      !(decomposeDept || decomposeShop || decomposeMonth)
    );
  }, [targetExecutionInfo]);

  /** 公司+只分解到月 */
  const isCompanyAndDecomposeMonth = useMemo(() => {
    if (!targetExecutionInfo) {
      return false;
    }

    const { assessDimension, decomposeDept, decomposeShop, decomposeMonth } =
      targetExecutionInfo;

    return (
      assessDimension === AssessmentDimensionEnumObj.公司 &&
      decomposeMonth &&
      !(decomposeDept || decomposeShop)
    );
  }, [targetExecutionInfo]);

  const onExpand = useCallback(
    (record: StockSaleTargetExecuteDetailTable) => {
      const newExpandedRowKeys = expandedRowKeys.includes(record.id)
        ? expandedRowKeys.filter((key) => key !== record.id)
        : [...expandedRowKeys, record.id];
      setExpandedRowKeys(newExpandedRowKeys);
    },
    [expandedRowKeys],
  );

  const columns = useMemo(() => {
    // 每次columns的改变，需要重置选中行
    const { assessDimension, decomposeDept, decomposeShop, decomposeMonth } =
      targetExecutionInfo || {};
    const newColumns = getColumnsByTypeSelect({
      assessDimension,
      isSplitToDepartment: !!decomposeDept,
      isSplitToStore: !!decomposeShop,
      isSplitToMonth: !!decomposeMonth,
      expandedRowKeys,
      isExecute: true,
      onExpand,
    }) as BizTableColumnType<StockSaleTargetExecuteDetailTable>[];
    if (assessDimension === AssessmentDimensionEnumObj.部门 && decomposeShop) {
      newColumns.unshift({
        title: '+',
        key: '+',
        hidden: true,
        needExport: true,
      });
    }

    return newColumns;
  }, [targetExecutionInfo, expandedRowKeys, onExpand]);

  useEffect(() => {
    const { assessDimension, decomposeShop } = targetExecutionInfo || {};
    if (assessDimension === AssessmentDimensionEnumObj.部门 && decomposeShop) {
      if (tableList?.length > 0) {
        // 执行默认展开
        setExpandedRowKeys(tableList.map((item) => item?.id ?? ''));
      }
    }
  }, [targetExecutionInfo, tableList]);

  const getRowClassName = useCallback(
    (record: StockSaleTargetExecuteDetailTable) => {
      if (record?.month?.includes('小计')) {
        return 'sub-total-row';
      }
      return '';
    },
    [],
  );

  const getCheckboxProps = useCallback(
    (record: StockSaleTargetExecuteDetailTable) => {
      return {
        disabled: record?.month?.includes('小计'),
      };
    },
    [],
  );

  const beforeListData = useCallback(
    (
      data: StockSaleTargetExecuteDetailTable[],
      pageVO: CommonTableResultVO<StockSaleTargetExecuteDetailTable>,
      responseAllData: StockSaleTargetExecuteQueryVO,
    ) => {
      const pageSummaryData = getTargetExecuteSummaryData(responseAllData);
      setSummaryData(pageSummaryData);
      const newData = handleFormatExecutionResData(responseAllData);
      setTableList(newData.detailList);
      return newData.detailList;
    },
    [],
  );

  return {
    tableRef,
    summaryData,
    id,
    isLoading,
    targetExecutionInfo,
    columns,
    expandedRowKeys,
    noShowDetailTable,
    isCompanyAndDecomposeMonth,
    onExpand,
    getRowClassName,
    getCheckboxProps,
    beforeListData,
  };
};
