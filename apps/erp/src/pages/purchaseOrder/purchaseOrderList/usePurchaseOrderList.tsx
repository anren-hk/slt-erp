import { useCallback, useRef, useState } from 'react';
import { useMutation } from '@slt/net-query';
import type { CommonRecord } from '@slt/base-utils';
import { useDepartments, type BizTableRef } from '@slt/biz-ui';
import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import {
  billBatchDeletePurchaseBill,
  billClosePurchaseOrder,
  billPurchaseBillCancel,
  type BillPurchasePageQueryDTO,
  type BillPurchasePageQueryParams,
} from '@slt/services';
import { useTabSearchParams } from '@/store/system';
import { useTabRefresh } from '@/hooks/useTabRefresh';
import { Modal, msgInfo, msgSuccess } from '@slt/base-ui';
import { DockingCloudWHBillStatusType } from '@slt/utils';
import { ReceiveStatus } from '../constants';
import type { PurchaseOrderListSearchFormValues } from '../types';

export const usePurchaseOrderList = () => {
  const [selectedRow, setSelectedRow] = useState<BillPurchasePageQueryDTO>();
  const [queryParams, setQueryParams] = useState<BillPurchasePageQueryParams>();
  const tableRef = useRef<BizTableRef<BillPurchasePageQueryDTO>>(null);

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
  const { mutate: mutateBatchDeletePurchaseBill } = useMutation(
    billClosePurchaseOrder,
  );

  const { mutate: cancelPurchaseBill } = useMutation(billPurchaseBillCancel, {
    mutationOptions: {
      onSuccess: (data, params) => {
        if (data.success) {
          msgSuccess('操作成功');
          onReload();
        }
      },
    },
  });
  const linkToPurchaseOrderAdd = useCallback(() => {
    openTab(routerMap.purchaseOrderAdd.route);
  }, [openTab]);

  const linkToPurchaseOrderDetail = useCallback(
    (id: string) => {
      if (id) {
        openTab(routerMap.purchaseOrderDetail.route, {
          search: { id },
        });
      }
    },
    [openTab],
  );

  /**
   * @description:
   * 单据状态为草稿时，点击提示：单据为草稿状态，无需终止
   * 单据为已取消状态时，点击提示：单据已取消，无需终止
   * 单据为已确认，且收货状态为全部收货时，点击提示：单据已全部收货，无需终止
   * 单据为已确认，且收货状态为待收货、部分收货、待云仓处理时，点击弹出二次确认弹窗
   */
  const stopPurchaseBill = useCallback(
    (
      id: string,
      billStatus: DockingCloudWHBillStatusType,
      receivedStatus: number | undefined,
    ) => {
      if (billStatus === DockingCloudWHBillStatusType['草稿']) {
        msgInfo('单据为草稿状态，无需终止');
        return;
      }

      if (billStatus === DockingCloudWHBillStatusType['已取消']) {
        msgInfo('单据已取消，无需终止');
        return;
      }

      if (billStatus === DockingCloudWHBillStatusType['已确认']) {
        switch (receivedStatus) {
          case ReceiveStatus['全部收货']:
            msgInfo('单据已全部收货，无需终止');
            break;

          case ReceiveStatus['待云仓处理']:
            msgInfo(
              '单据已推送云仓且未入库，请直接取消单据，取消将撤回云仓单据',
            );
            break;
          case ReceiveStatus['待收货']:
          case ReceiveStatus['部分收货']:
            // 弹出二次确认弹窗
            Modal.confirm({
              title: '提示',
              content: '确定终止采购吗? 终止后不允许再入库',
              onOk: async () => {
                const res = await mutateBatchDeletePurchaseBill({ id });
                if (res.success) {
                  msgSuccess('终止成功');
                  tableRef.current?.reload();
                }
              },
            });
            break;

          default:
            break;
        }
      }
    },
    [mutateBatchDeletePurchaseBill],
  );

  const onReload = useCallback(() => {
    tableRef.current?.reload();
  }, [tableRef]);

  const onRowClick = useCallback((record: BillPurchasePageQueryDTO) => {
    setSelectedRow(record);
  }, []);

  const beforeListData = useCallback(
    (dataSource: BillPurchasePageQueryDTO[], res: CommonRecord) => {
      const { list } = res;
      setSelectedRow(list?.length ? list[0] : undefined);
      return dataSource;
    },
    [],
  );

  const beforeSearchData = useCallback(
    (
      params: PurchaseOrderListSearchFormValues,
    ): BillPurchasePageQueryParams => {
      const { departmentIdList } = params;
      const newParams = {
        ...params,
        departmentId: departmentIdList?.length
          ? departmentIdList[departmentIdList.length - 1]
          : undefined,
      };
      setQueryParams(newParams);
      return newParams;
    },
    [],
  );

  return {
    initialSearchValues,
    tableRef,
    selectedRow,
    departmentOptions,
    queryParams,
    stopPurchaseBill,
    linkToPurchaseOrderAdd,
    linkToPurchaseOrderDetail,
    onReload,
    onRowClick,
    batchDeletePurchaseBill,
    beforeSearchData,
    beforeListData,
    cancelPurchaseBill,
  };
};
