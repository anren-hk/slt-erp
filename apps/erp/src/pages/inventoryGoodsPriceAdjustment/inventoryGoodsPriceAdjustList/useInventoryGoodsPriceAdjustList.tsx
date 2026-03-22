import type { GoodsPriceAdjustmentListType } from '@slt/services';
import { useDepartments, type BizTableRef } from '@slt/biz-ui';
import { Modal, msgError, msgSuccess } from '@slt/base-ui';
import { type CommonRecord } from '@slt/base-utils';
import { useMutation } from '@slt/net-query';
import {
  billTransferBillPushCloudWarehouse,
  adjustPriceBillBatchDelete,
  adjustPriceBillDelete,
  billTransferBillCancel,
} from '@slt/services';
import {
  BillBusinessType,
  BillTypeEnum,
  CommonBillStatusType,
} from '@slt/utils';

import { useTabRefresh } from '@/hooks/useTabRefresh';
import { useTabSearchParams } from '@/store/system';
import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';

import { useCallback, useRef, useState } from 'react';

type InventoryCheckProps = {
  linkToInWarehouseDetail: (id: string) => void;
};

export const useInventoryReportLoss = (props: InventoryCheckProps) => {
  const [selectedRow, setSelectedRow] =
    useState<GoodsPriceAdjustmentListType>();
  const tableRef = useRef<BizTableRef<GoodsPriceAdjustmentListType>>(null);
  const { departmentOptions } = useDepartments();
  const { openTab } = useOpenTab();

  const params = useTabSearchParams();
  const billNo = params.get('transferOutBillNo') || undefined;

  const reloadTable = useCallback(() => {
    tableRef.current?.reload();
  }, [tableRef]);

  useTabRefresh({
    refreshFunc: () => {
      reloadTable();
    },
  });

  const { mutate: batchDeletePurchaseBill } = useMutation(
    adjustPriceBillBatchDelete,
  );

  const { mutate: transferBillCancel } = useMutation(billTransferBillCancel);

  const { mutate: transferBillPushCloudWarehouse } = useMutation(
    billTransferBillPushCloudWarehouse,
  );

  const { mutate: singleAdjustPriceBillDelete } = useMutation(
    adjustPriceBillDelete,
  );

  const onRowClick = useCallback((record: GoodsPriceAdjustmentListType) => {
    setSelectedRow(record);
  }, []);

  const gotoEdit = useCallback(
    (id: string, billStatus: number) => {
      if (billStatus === CommonBillStatusType['已确认']) {
        msgError('已确认状态不支持编辑');
      } else {
        openTab(routerMap.inventoryGoodsPriceAdjustmentEdit.route, {
          search: { id },
        });
      }
    },
    [openTab],
  );

  const gotoDelete = useCallback(
    async (id: string, billStatus: number) => {
      if (billStatus === CommonBillStatusType['已确认']) {
        msgError('已确认状态不支持删除');
      } else {
        Modal.confirm({
          title: '确认删除?',
          onOk: async () => {
            const res = await singleAdjustPriceBillDelete({ id });
            if (res.success) {
              msgSuccess('删除成功');
              reloadTable();
            }
          },
        });
      }
    },
    [reloadTable, singleAdjustPriceBillDelete],
  );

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
      businessType: BillBusinessType.库存调价单库存调价,
      billType: BillTypeEnum.库存调价单,
    };

    return newParams;
  }, []);

  return {
    billNo,
    tableRef,
    selectedRow,
    departmentOptions,
    gotoEdit,
    gotoDelete,
    reloadTable,
    onRowClick,
    transferBillCancel,
    transferBillPushCloudWarehouse,
    batchDeletePurchaseBill,
    beforeListData,
    beforeSearchData,
  };
};
