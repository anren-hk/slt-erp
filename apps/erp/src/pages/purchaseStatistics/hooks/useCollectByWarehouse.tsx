import { useCallback, useEffect, useRef, useState } from 'react';
import { useWindowSize } from 'usehooks-ts';
import type { IOption, TreeDataNodeWithParents } from '@slt/base-ui';
import { Form } from '@slt/base-ui';
import { type BizTableRef } from '@slt/biz-ui';
import { useMutation } from '@slt/net-query';
import {
  basicWarehouseBatchDelete,
  basicWarehouseBatchDisable,
  basicWarehouseBatchEnable,
  billPurchaseHeaderStatisticsQuery,
  type ResponsePurchaseCollectStatisticsData,
} from '@slt/services';
import { useTabRefresh } from '@/hooks/useTabRefresh';
import { useGoodsCategoryTreeData } from '@/hooks/bizHooks/useGoodsCategoryTreeData';
import { CategoryTreeTypeEnum } from '@/constants/common';
import type {
  PurchaseStatisticsDimensionType,
  PurchaseStatisticsHeaderData,
  RequestPurchaseHeaderStatisticsFormData,
} from '../types';
import type { CommonRecord } from '@slt/base-utils';
import { useCollectColumns } from './useCollectColumns';
import { handleFormatSearchData } from '../utils';

export const useCollectByWarehouse = (props: {
  type: PurchaseStatisticsDimensionType;
}) => {
  const { type } = props;
  const tableRef =
    useRef<BizTableRef<ResponsePurchaseCollectStatisticsData>>(null);
  const [headerData, setHeaderData] = useState<PurchaseStatisticsHeaderData>();
  const [summaryData, setSummaryData] = useState<CommonRecord>({});
  const [searchData, setSearchData] =
    useState<RequestPurchaseHeaderStatisticsFormData>();
  const { searchColumns, tableColumns } = useCollectColumns({
    type,
    searchData,
  });
  const [form] = Form.useForm<CommonRecord>();
  const treeRef = useRef<{
    setCurrentSelectNodes: (nodes?: TreeDataNodeWithParents[]) => void;
  }>(null);

  const { mutate: mutateHeaderStatisticsData, isMutating: isLoading } =
    useMutation(billPurchaseHeaderStatisticsQuery);
  const { mutate: mutateEnableWarehouse } = useMutation(
    basicWarehouseBatchEnable,
  );
  const { mutate: mutateDeleteWarehouse } = useMutation(
    basicWarehouseBatchDelete,
  );
  const { mutate: mutateDisableWarehouse } = useMutation(
    basicWarehouseBatchDisable,
  );

  const { height: windowHeight = 0 } = useWindowSize();

  const {
    treeData,
    selectedNode,
    treeLoading,
    onTreeNodeChange,
    onTreeSortChange,
    onTreeNodeAdd,
    onSelectTreeNode,
  } = useGoodsCategoryTreeData({
    treeRef,
    type: CategoryTreeTypeEnum.Warehouse,
  });

  useTabRefresh({
    refreshFunc: () => {
      tableRef.current?.reload();
    },
  });

  useEffect(() => {
    if (!searchData) {
      return;
    }

    const requestParams = handleFormatSearchData(searchData);
    void mutateHeaderStatisticsData(requestParams).then((res) => {
      if (res.data) {
        const {
          billCount,
          purchaseCount,
          returnCount,
          totalPurchaseCount,
          purchaseDiscountAmount,
          returnDiscountAmount,
          totalDiscountAmount,
        } = res.data;
        setHeaderData({
          totalPurchaseCount,
          totalAmount: totalDiscountAmount,
          billCount,
        });
        setSummaryData({
          purchaseQty: purchaseCount,
          returnQty: returnCount,
          purchaseTotalQty: totalPurchaseCount,
          purchaseAmount: purchaseDiscountAmount,
          returnAmount: returnDiscountAmount,
          purchaseTotalAmount: totalDiscountAmount,
        });
      }
    });
  }, [searchData, mutateHeaderStatisticsData]);

  const getExportParams = useCallback(() => {
    const param = form.getFieldsValue();
    const searchData = handleFormatSearchData(param);
    const params = {
      queryCondition: {
        ...searchData,
      },
    };

    return params;
  }, [form]);

  return {
    headerData,
    summaryData,
    form,
    searchColumns,
    tableColumns,
    windowHeight,
    tableRef,
    treeRef,
    treeData,
    selectedNode,
    treeLoading,
    isLoading,
    setSearchData,
    getExportParams,
    onTreeNodeChange,
    onTreeSortChange,
    onTreeNodeAdd,
    onSelectTreeNode,
    mutateDeleteWarehouse,
    mutateDisableWarehouse,
    mutateEnableWarehouse,
  };
};
