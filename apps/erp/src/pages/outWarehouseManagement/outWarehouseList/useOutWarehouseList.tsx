import { useOpenTab } from '@/hooks/useOpenTab';
import { useTabRefresh } from '@/hooks/useTabRefresh';
import { routerMap } from '@/router/routerMap';
import { useTabSearchParams } from '@/store/system';
import { Form } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import { type BizTableRef } from '@slt/biz-ui';
import { useMutation, useQuery } from '@slt/net-query';
import {
  billBatchDeleteSaleBill,
  purchaseConfigQueryService,
  type BillSalePageQueryDTO,
  type BillSalePageQueryParams,
} from '@slt/services';
import { BillTypeEnum } from '@slt/utils';
import { useCallback, useRef, useState } from 'react';
export const useOutWarehouseList = () => {
  const tableRef = useRef<BizTableRef<BillSalePageQueryDTO>>(null);
  const [selectedRow, setSelectedRow] = useState<BillSalePageQueryDTO>();
  const [queryParams, setQueryParams] = useState<BillSalePageQueryParams>();
  // 数据刷新
  const [refresh, setRefresh] = useState(false);
  const [form] = Form.useForm<BillSalePageQueryParams>();

  useTabRefresh({
    refreshFunc: () => {
      onReload();
    },
  });

  const { openTab } = useOpenTab();
  const searchParams = useTabSearchParams();
  const initialSearchValues = Object.fromEntries(searchParams);

  const { data: purchaseData } = useQuery(purchaseConfigQueryService());
  const { mutate: batchDeleteSaleBill } = useMutation(billBatchDeleteSaleBill);

  const linkToOutWarehouseAdd = useCallback(() => {
    openTab(routerMap.outWarehouseAdd.route);
  }, [openTab]);

  const linkToOutWarehouseDetail = useCallback(
    (id: string) => {
      if (id) {
        openTab(routerMap.outWarehouseDetail.route, {
          search: { id },
        });
      }
    },
    [openTab],
  );

  const onReload = useCallback(() => {
    tableRef.current?.reload();
  }, [tableRef]);

  const onRowClick = useCallback((record: BillSalePageQueryDTO) => {
    setSelectedRow(record);
  }, []);

  const beforeListData = useCallback(
    (dataSource: BillSalePageQueryDTO[], res: CommonRecord) => {
      const { list } = res;
      setSelectedRow(list?.length ? list[0] : undefined);
      return dataSource;
    },
    [],
  );

  const beforeSearchData = useCallback((params: BillSalePageQueryParams) => {
    const { departmentId } = params;
    const newParams = {
      ...params,
      billType: BillTypeEnum.销售出库单,
      departmentId: departmentId?.length
        ? departmentId[departmentId.length - 1]
        : undefined,
    };

    setQueryParams(newParams);
    return newParams;
  }, []);

  const getExportParams = useCallback(() => {
    const param = beforeSearchData(form.getFieldsValue(true));
    const { skuIdList = [] } = param;
    const skuIdListInfo = skuIdList.length
      ? skuIdList.map((v) => v?.value)
      : [];

    const params = {
      queryCondition: {
        ...param,
        skuIdList: skuIdListInfo,
        billIdList: tableRef.current?.getSelectedRows().selectedRowKeys,
      },
    };

    return params;
  }, [form, beforeSearchData]);

  return {
    form,
    initialSearchValues,
    tableRef,
    selectedRow,
    refresh,
    purchaseData,
    queryParams,
    setRefresh,
    beforeListData,
    linkToOutWarehouseAdd,
    linkToOutWarehouseDetail,
    onReload,
    onRowClick,
    batchDeleteSaleBill,
    beforeSearchData,
    getExportParams,
  };
};
