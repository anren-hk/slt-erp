import { useOpenTab } from '@/hooks/useOpenTab';
import { useTabRefresh } from '@/hooks/useTabRefresh';
import { routerMap } from '@/router/routerMap';
import { useTabSearchParams } from '@/store/system';
import { Form } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import { useDepartments, type BizTableRef } from '@slt/biz-ui';
import { useMutation } from '@slt/net-query';
import {
  billBatchDeleteSaleBill,
  type BillSalePageQueryDTO,
  type BillSalePageQueryParams,
} from '@slt/services';
import { BillTypeEnum } from '@slt/utils';
import { useCallback, useRef, useState } from 'react';
export const useSalesReturnedList = () => {
  const tableRef = useRef<BizTableRef<CommonRecord>>(null);
  const [selectedRow, setSelectedRow] = useState<BillSalePageQueryDTO>();
  const [queryParams, setQueryParams] = useState<BillSalePageQueryParams>();
  // 数据刷新
  const [refresh, setRefresh] = useState(false);

  useTabRefresh({
    refreshFunc: () => {
      onReload();
    },
  });

  const [form] = Form.useForm<CommonRecord>();
  const { departmentOptions } = useDepartments();

  const { openTab } = useOpenTab();
  const searchParams = useTabSearchParams();
  const initialSearchValues = Object.fromEntries(searchParams);

  const { mutate: batchDeleteSaleBill } = useMutation(billBatchDeleteSaleBill);

  const linkToSalesReturnedAdd = useCallback(() => {
    openTab(routerMap.salesReturnedAdd.route);
  }, [openTab]);

  const linkToSalesReturnDetail = useCallback(
    (id: string) => {
      if (id) {
        openTab(routerMap.salesReturnedDetail.route, {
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
    (dataSource: CommonRecord[], res: CommonRecord) => {
      const { list } = res;
      setSelectedRow(list?.length ? list[0] : undefined);
      return dataSource;
    },
    [],
  );

  const beforeSearchData = useCallback((params: CommonRecord) => {
    const { departmentId } = params;
    const newParams = {
      ...params,
      departmentId: departmentId?.length
        ? departmentId[departmentId.length - 1]
        : undefined,
      billType: BillTypeEnum.销售退货单,
    };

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
    departmentOptions,
    queryParams,
    getExportParams,
    beforeListData,
    linkToSalesReturnedAdd,
    linkToSalesReturnDetail,
    onReload,
    onRowClick,
    batchDeleteSaleBill,
    beforeSearchData,
    refresh,
    setRefresh,
  };
};
