import type {
  GoodsPriceAdjustmentListType,
  TransferBillList,
} from '@slt/services';
import { useDepartments, type BizTableRef } from '@slt/biz-ui';
import { msgSuccess } from '@slt/base-ui';
import { type CommonRecord } from '@slt/base-utils';
import { useMutation } from '@slt/net-query';
import {
  billTransferBillPushCloudWarehouse,
  billTransferBillCancel,
  billTransferBillBatchDelete,
} from '@slt/services';
import { BillBusinessType, BillTypeEnum } from '@slt/utils';

import { useTabRefresh } from '@/hooks/useTabRefresh';
import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';

import { useCallback, useRef, useState } from 'react';
import type { OtherOutWarehouseListFormValue } from '../types';

export const useOtherInWarehouseList = () => {
  const [selectedRow, setSelectedRow] =
    useState<GoodsPriceAdjustmentListType>();
  const tableRef = useRef<BizTableRef<TransferBillList>>(null);
  const { departmentOptions } = useDepartments();
  const { openTab } = useOpenTab();

  const reloadTable = useCallback(() => {
    tableRef.current?.reload();
  }, [tableRef]);

  useTabRefresh({
    refreshFunc: () => {
      reloadTable();
    },
  });

  /**请求部分 */
  const { mutate: transferBillCancel } = useMutation(billTransferBillCancel);
  const { mutate: transferBillPushCloudWarehouse } = useMutation(
    billTransferBillPushCloudWarehouse,
  );
  const { mutate: batchDeletePurchaseBill } = useMutation(
    billTransferBillBatchDelete,
  );

  const onRowClick = useCallback((record: GoodsPriceAdjustmentListType) => {
    setSelectedRow(record);
  }, []);

  /**新增单据 */
  const handleAddOtherInWarehouse = useCallback(() => {
    openTab(routerMap.otherInWarehouseAdd.route);
  }, [openTab]);

  /**点击单号跳转详情页面 */
  const linkToOtherInWarehouseDetail = useCallback(
    (id: string) => {
      if (id) {
        openTab(routerMap.otherInWarehouseDetail.route, {
          search: { id },
        });
      }
    },
    [openTab],
  );

  /**点击取消撤回单据 */
  const cancelTransferBillCancel = useCallback(
    async (id: string) => {
      const res = await transferBillCancel({
        id,
      });
      if (res.success && res.data) {
        reloadTable();
        msgSuccess('取消成功');
      }
    },
    [reloadTable, transferBillCancel],
  );

  const beforeListData = useCallback(
    (dataSource: TransferBillList[], res: CommonRecord) => {
      const { list } = res;
      setSelectedRow(list?.length ? list[0] : undefined);
      return dataSource;
    },
    [],
  );

  const beforeSearchData = useCallback(
    (params: OtherOutWarehouseListFormValue) => {
      const { departmentId } = params;
      const newParams: CommonRecord = {
        ...params,
        departmentId: departmentId?.length
          ? departmentId[departmentId.length - 1]
          : undefined,
        businessType: BillBusinessType.其他入库单其他入库,
        billType: BillTypeEnum.其他入库单,
      };

      return newParams;
    },
    [],
  );

  return {
    tableRef,
    selectedRow,
    departmentOptions,
    reloadTable,
    onRowClick,
    transferBillCancel,
    cancelTransferBillCancel,
    handleAddOtherInWarehouse,
    linkToOtherInWarehouseDetail,
    transferBillPushCloudWarehouse,
    batchDeletePurchaseBill,
    beforeListData,
    beforeSearchData,
  };
};
