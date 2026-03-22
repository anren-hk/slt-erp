import { useOpenTab } from '@/hooks/useOpenTab';
import { useTabRefresh } from '@/hooks/useTabRefresh';
import { routerMap } from '@/router/routerMap';
import { useTabSearchParams } from '@/store/system';
import { Form, msgSuccess } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import { useDepartments, type BizTableRef } from '@slt/biz-ui';
import { useMutation } from '@slt/net-query';
import {
  billBatchDeletePurchaseBill,
  billPurchaseBillCancel,
  type BillPurchasePageQueryDTO,
  type BillPurchasePageQueryParams,
} from '@slt/services';
import { BillTypeEnum } from '@slt/utils';
import { useCallback, useRef, useState } from 'react';

export const useProcurementReturnList = () => {
  const [selectedRow, setSelectedRow] = useState<BillPurchasePageQueryDTO>();
  const [queryParams, setQueryParams] = useState<BillPurchasePageQueryParams>();

  // 强制更新
  const [refresh, setRefresh] = useState([]);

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

  const { mutate: cancelCloudWarehouseBill } = useMutation(
    billPurchaseBillCancel,
    {
      mutationOptions: {
        onSuccess: (data) => {
          if (data.success) {
            msgSuccess('操作成功');
            onReload();
          }
        },
      },
    },
  );

  const linkToProcurementReturnAdd = useCallback(() => {
    openTab(routerMap.procurementReturnAdd.route);
  }, [openTab]);

  const linkToProcurementReturnDetail = useCallback(
    (id: string) => {
      if (id) {
        openTab(routerMap.procurementReturnDetail.route, {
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
      if (list?.length) {
        setSelectedRow(list[0]);
      } else {
        setSelectedRow(undefined);
      }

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
        billType: BillTypeEnum.采购退货单,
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
    refresh,
    queryParams,
    setRefresh,
    getExportParams,
    linkToProcurementReturnAdd,
    linkToProcurementReturnDetail,
    onReload,
    onRowClick,
    batchDeletePurchaseBill,
    beforeSearchData,
    beforeListData,
    cancelCloudWarehouseBill,
  };
};
