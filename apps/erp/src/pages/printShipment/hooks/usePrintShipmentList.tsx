import { useNavigateTabSearchParams } from '@/hooks/bizHooks';
import { useOpenTab } from '@/hooks/useOpenTab';
import { useTabRefresh } from '@/hooks/useTabRefresh';
import {
  DeliveryMethodEnum,
  OrderStatus,
} from '@/pages/order/orderManagement/constants';
import { routerMap } from '@/router/routerMap';
import { Form, Modal, msgSuccess, msgWarn, Typography } from '@slt/base-ui';
import { batchOperationConfirm } from '@slt/biz-ui';
import { useMutation, type NetQueryDataType } from '@slt/net-query';
import type {
  BatchOperationResultVO,
  CommonTableResultVO,
  SaleOrderDeliveryPageDTO,
} from '@slt/services';
import {
  omsSaleOrderDeliveryBatchHandlingAsync,
  tmsWaybillClearLogistics,
  tmsWaybillRecycleLogistics,
} from '@slt/services';
import { ASYNC_API_SUCCESS_TIPS } from '@slt/utils';
import { useCallback, useEffect, useRef, useState } from 'react';
import { isNil } from 'lodash-es';
import type { QueryFormValues } from '../types';
import { PrintStatusEnum } from '../constants';
import { formatAddressQueryParams } from '@/pages/order/utils';

const localStorageKey = 'slt_printed_delivery';

export const usePrintShipmentList = () => {
  /**当前点击行 */
  const [selectedRow, setSelectedRow] = useState<SaleOrderDeliveryPageDTO>();
  const [printedDelivery, setPrintedDelivery] = useState(false);

  const queryParamsRef = useRef<QueryFormValues>({});

  const { mutate: clearLogistics } = useMutation(tmsWaybillClearLogistics);
  const { mutate: recycleLogistics } = useMutation(tmsWaybillRecycleLogistics);
  const { mutate: batchDeliveryAsync } = useMutation(
    omsSaleOrderDeliveryBatchHandlingAsync,
  );

  const { tableRef, form } = useNavigateTabSearchParams<
    SaleOrderDeliveryPageDTO,
    QueryFormValues
  >();

  useTabRefresh({
    refreshFunc: () => {
      onReload();
    },
  });

  const { openTab } = useOpenTab();

  const orderStatusList = Form.useWatch('orderStatusList', form);

  const onReload = useCallback(() => {
    tableRef?.current?.reload();
  }, [tableRef]);

  const onRowClick = useCallback((record: SaleOrderDeliveryPageDTO) => {
    setSelectedRow({
      ...record,
    });
  }, []);

  const beforeSearchData = useCallback((params: QueryFormValues) => {
    const {
      printCount,
      createTime,
      platOrderCreateTime,
      payTime,
      confirmTime,
      printTime,
      deliveryTime,
      deadlineDeliveryTime,
      inspectionTime,
      weightTime,
      skuCodeType,
      skuCodeValue,
      receiverInfoType,
      receiverAddressValue,
      receiverInfoValue,
      includeTagList,
      excludeTagList,
      ...rest
    } = params;
    let newParams = {
      ...rest,
      [skuCodeType as keyof QueryFormValues]: skuCodeValue,
      includeTagList: includeTagList
        ? includeTagList?.map((item) => item?.label)
        : undefined,
      excludeTagList: excludeTagList
        ? excludeTagList?.map((item) => item?.label)
        : undefined,
      [receiverInfoType as keyof QueryFormValues]: receiverInfoValue
        ? receiverInfoValue
        : undefined,
    };

    /**收件人省、市、区 */
    if (receiverInfoType && receiverAddressValue) {
      newParams = {
        ...newParams,
        [receiverInfoType as keyof QueryFormValues]: formatAddressQueryParams(
          receiverInfoType,
          receiverAddressValue,
        ),
      };
    }

    queryParamsRef.current = newParams;
    return newParams;
  }, []);

  const beforeListData = useCallback(
    (
      dataSource: SaleOrderDeliveryPageDTO[],
      res: CommonTableResultVO<SaleOrderDeliveryPageDTO>,
    ) => {
      const { list } = res;
      setSelectedRow(list?.length ? list[0] : undefined);
      return dataSource;
    },
    [],
  );

  /**获取当前勾选数据 */
  const getCheckedRows = useCallback(
    (isSingle = false) => {
      const obj = tableRef.current?.getSelectedRows();
      if (obj?.selectedRowKeys?.length) {
        if (isSingle && obj?.selectedRowKeys?.length > 1) {
          msgWarn('请勾选一个订单');
          return;
        }
        return obj;
      } else {
        msgWarn(`请先勾选${isSingle ? '一个' : ''}订单`);
      }
    },
    [tableRef],
  );

  /**打单发货 */
  const handleLinkToPrintShipment = useCallback(
    (saleOrderIdList: string[]) => {
      openTab(routerMap.printShipment.route, {
        tabSearch: {
          saleOrderIdList,
          orderStatusList: [OrderStatus.Delivered], //已发货
        },
        search: {
          newTab: true,
        },
      });
    },
    [openTab],
  );

  const handleBatchOperationConfirm = useCallback(
    (response: NetQueryDataType<BatchOperationResultVO>) => {
      batchOperationConfirm({
        response,
        tableId: 'batchOperateResultList',
        copyKey: 'key',
        reload: onReload,
        getTableColumns: () => [
          {
            title: '订单号',
            key: 'key',
            dataIndex: 'key',
            width: '40%',
          },
          {
            title: '失败原因',
            key: 'failReason',
            dataIndex: 'failReason',
            width: '50%',
          },
        ],
      });
    },
    [onReload],
  );

  /**清空单号 */
  const handleClearLogisticsNo = useCallback(() => {
    const selected = getCheckedRows();
    if (selected?.selectedRowKeys) {
      Modal.confirm({
        title: '提示',
        content: '是否确认清空单号？',
        onOk: async () => {
          const saleOrderIds = selected?.selectedRowKeys;
          const res = await clearLogistics({ saleOrderIds });
          if (res.success) {
            msgSuccess('操作成功');
            onReload();
          }
        },
      });
    }
  }, [clearLogistics, getCheckedRows, onReload]);

  /**清空并回收单号 */
  const handleRecycleLogisticsNo = useCallback(
    async (saleOrderIds: string[]) => {
      const res = await recycleLogistics({ saleOrderIds });
      if (res.success) {
        handleBatchOperationConfirm(res);
      }
    },
    [handleBatchOperationConfirm, recycleLogistics],
  );

  /**清空并回收单号-校验提示 */
  const handleRecycleCheck = useCallback(() => {
    const selected = getCheckedRows();
    if (selected?.selectedRows?.length && selected?.selectedRows.length) {
      const result = selected?.selectedRows?.find(
        (item) => OrderStatus.Delivered === (item.orderStatus as OrderStatus),
      );
      if (result) {
        Modal.confirm({
          title: '提示',
          content: (
            <>
              您勾选的订单中包含已发货订单，是否确认回收单号？ (
              <Typography.Text className="text-volcano-5">
                单号回收后不能揽收
              </Typography.Text>
              )
            </>
          ),
          onOk: () => {
            void handleRecycleLogisticsNo(selected?.selectedRowKeys);
          },
        });
      } else {
        Modal.confirm({
          title: '提示',
          content: '回收成功会清空物流单号，是否确认回收？',
          okText: '确认回收',
          onOk: () => {
            void handleRecycleLogisticsNo(selected?.selectedRowKeys);
          },
        });
      }
    }
  }, [getCheckedRows, handleRecycleLogisticsNo]);

  /**批量发货结果处理 */
  const handleBatchDeliveryResult = useCallback(
    (
      title: string,
      saleOrderIdList: string[],
      res: NetQueryDataType<BatchOperationResultVO>,
    ) => {
      const { allSuccess, total, success } = res?.data || {};
      //全部成功
      if (allSuccess && total === success) {
        msgSuccess(
          <>
            {title}成功<span className="text-primary">{total}</span>单，
            <Typography.Link
              onClick={() => handleLinkToPrintShipment(saleOrderIdList)}
            >
              去查看
            </Typography.Link>
          </>,
        );
        onReload();
      } else {
        handleBatchOperationConfirm(res);
      }
    },
    [handleBatchOperationConfirm, handleLinkToPrintShipment, onReload],
  );

  /** 异步批量发货 */
  const handleBatchDeliveryReq = useCallback(
    async (saleOrderIds: string[]) => {
      const res = await batchDeliveryAsync({ saleOrderIds });
      if (res.success) {
        msgSuccess(ASYNC_API_SUCCESS_TIPS);
        onReload();
      }
    },
    [batchDeliveryAsync, onReload],
  );

  const handleBatchDelivery = useCallback(() => {
    const selected = getCheckedRows();
    if (selected?.selectedRows) {
      const { selectedRows } = selected;

      /**校验是否存在配送方式是物流且物流单号为空的订单*/
      if (
        selectedRows?.some(
          (item) =>
            item.deliveryMethod === DeliveryMethodEnum.物流 &&
            !item.logisticsNo,
        )
      ) {
        msgWarn('提交发货的订单必须有物流单号');
        return;
      }

      /**校验是否存在未打印过订单*/
      if (
        selectedRows?.some(
          (item) => item.printStatus === PrintStatusEnum.未打印,
        )
      ) {
        Modal.confirm({
          title: '批量发货',
          content: '勾选了未打印物流单的订单，是否确认发货？',
          onOk: () => {
            void handleBatchDeliveryReq(selected?.selectedRowKeys);
          },
        });
      } else {
        void handleBatchDeliveryReq(selected?.selectedRowKeys);
      }
    }
  }, [getCheckedRows, handleBatchDeliveryReq]);

  const onSwitchChange = useCallback((value: boolean) => {
    setPrintedDelivery(value);
    localStorage.setItem(localStorageKey, Number(value) + '');
  }, []);

  const getPrintedDeliveryConfig = useCallback(() => {
    const value = localStorage.getItem(localStorageKey);
    if (!isNil(value)) {
      return Boolean(Number(value));
    }
    return false;
  }, []);

  useEffect(() => {
    const value = getPrintedDeliveryConfig();
    setPrintedDelivery(value);
  }, [getPrintedDeliveryConfig]);

  return {
    form,
    tableRef,
    queryParams: queryParamsRef.current,
    selectedRow,
    printedDelivery,
    orderStatusList,
    beforeSearchData,
    onReload,
    onRowClick,
    beforeListData,
    getCheckedRows,
    handleClearLogisticsNo,
    handleRecycleCheck,
    handleBatchDelivery,
    handleBatchDeliveryResult,
    onSwitchChange,
    getPrintedDeliveryConfig,
  };
};
