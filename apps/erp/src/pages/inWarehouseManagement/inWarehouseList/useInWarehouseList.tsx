import { useOpenTab } from '@/hooks/useOpenTab';
import { useTabRefresh } from '@/hooks/useTabRefresh';
import { routerMap } from '@/router/routerMap';
import { useTabSearchParams } from '@/store/system';
import { Form } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import { useDepartments, type BizTableRef } from '@slt/biz-ui';
import { useMutation, useQuery } from '@slt/net-query';
import {
  billBatchDeletePurchaseBill,
  purchaseConfigQueryService,
  type BillPurchasePageQueryDTO,
  type BillPurchasePageQueryParams,
} from '@slt/services';
import { BillTypeEnum } from '@slt/utils';
import { useCallback, useRef, useState } from 'react';

export const useInWarehouseList = () => {
  /** 判断【系统配置采购设置-印刷协同】是否开启 */
  const { data: purchaseData } = useQuery(purchaseConfigQueryService());
  const [selectedRow, setSelectedRow] = useState<BillPurchasePageQueryDTO>();
  // 数据刷新
  const [refresh, setRefresh] = useState(false);
  const [queryParams, setQueryParams] = useState<BillPurchasePageQueryParams>();

  const tableRef = useRef<BizTableRef<BillPurchasePageQueryDTO>>(null);
  const [form] = Form.useForm<CommonRecord>();

  useTabRefresh({
    refreshFunc: () => {
      onReload();
    },
  });

  const { departmentOptions } = useDepartments();
  const { openTab } = useOpenTab();
  const searchParams = useTabSearchParams();
  const initialSearchValues = Object.fromEntries(searchParams);

  const { mutate: batchDeletePurchaseBill } = useMutation(
    billBatchDeletePurchaseBill,
  );

  const linkToInWarehouseAdd = useCallback(() => {
    openTab(routerMap.inWarehouseAdd.route);
  }, [openTab]);

  const linkToInWarehouseDetail = useCallback(
    (id: string) => {
      if (id) {
        openTab(routerMap.inWarehouseDetail.route, {
          search: { id },
        });
      }
    },
    [openTab],
  );

  const onReload = useCallback(() => {
    tableRef.current?.reload();
  }, [tableRef]);

  const onRowClick = useCallback((record: BillPurchasePageQueryDTO) => {
    setSelectedRow(record);
  }, []);

  const beforeListData = useCallback(
    (dataSource: CommonRecord[], res: CommonRecord) => {
      const { list } = res;
      setSelectedRow(list?.length ? list[0] : undefined);
      return dataSource;
    },
    [],
  );

  const beforeSearchData = useCallback((params: CommonRecord) => {
    const { departmentId } = params;
    const newParams: CommonRecord = {
      ...params,
      departmentId: departmentId?.length
        ? departmentId[departmentId.length - 1]
        : undefined,
    };
    if (newParams?.bizUserIdList) {
      newParams.bizUserIdList = Array.isArray(newParams.bizUserIdList)
        ? newParams.bizUserIdList
        : [newParams.bizUserIdList];
    }

    setQueryParams(newParams);
    return newParams;
  }, []);

  const getExportParams = useCallback(() => {
    const param = beforeSearchData(form.getFieldsValue(true));
    const { skuIdList = [] } = param;
    const skuIdListInfo = skuIdList.length ? skuIdList.map((v) => v.value) : [];

    const params = {
      queryCondition: {
        ...param,
        skuIdList: skuIdListInfo,
        billType: BillTypeEnum.采购入库单,
        billIdList: tableRef.current?.getSelectedRows().selectedRowKeys,
      },
    };

    return params;
  }, [form, beforeSearchData]);

  return {
    purchaseData,
    form,
    initialSearchValues,
    tableRef,
    selectedRow,
    departmentOptions,
    linkToInWarehouseAdd,
    linkToInWarehouseDetail,
    onReload,
    onRowClick,
    batchDeletePurchaseBill,
    beforeSearchData,
    beforeListData,
    getExportParams,
    refresh,
    setRefresh,
    queryParams,
  };
};
