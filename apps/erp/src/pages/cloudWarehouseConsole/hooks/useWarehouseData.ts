import { useRequest } from 'ahooks';
import { cloudWarehouseDockingSummary } from '@slt/services';
import type { AppKeyConfigTypeEnum } from '../utils';
import { net } from '@slt/net';

export const useWarehouseData = (
  appKeyConfigType: AppKeyConfigTypeEnum,
  id?: string,
  warehouseId?: string,
  startTime?: string,
  endTime?: string,
) => {
  const { data } = useRequest(
    () =>
      net.fetch(
        cloudWarehouseDockingSummary({
          appKeyConfigType,
          dockingId: id ?? '',
          warehouseId: warehouseId ?? '',
          startTime: startTime ?? '',
          endTime: endTime ?? '',
        }),
      ),
    {
      manual: !(warehouseId && startTime && endTime),
      refreshDeps: [warehouseId, appKeyConfigType, startTime, endTime],
    },
  );

  const {
    pendingApprove,
    pushed,
    shipping,
    shipped,
    nearTimeoutDelivery: deliveryTimeout,
  } = data?.data?.orderSummary ?? {};

  const {
    orderPushFailure,
    afterSalesPushFailure,
    shippedFail,
    afterSalesReceiveFailure,
    cancelFailure,
  } = data?.data?.qimenRecordSummary ?? {};

  const { waitReceive, nearTimeoutDelivery: receiptTimeout } =
    data?.data?.afterSaleOrderSummary ?? {};

  return {
    /** 待审核推送/接单成功 */
    pendingApprove,
    /** 已推送 */
    pushed,
    /** 待发货/待云仓发货 */
    shipping,
    /** 已发货 */
    shipped,
    /** 发货即将超时 */
    deliveryTimeout,
    /** 订单推单失败 */
    orderPushFailure,
    /** 售后推单失败 */
    afterSalesPushFailure,
    /** 发货失败 */
    shippedFail,
    /** 取消失败 */
    cancelFailure,
    /** 售后收货失败 */
    afterSalesReceiveFailure,
    /** 收货即将超时 */
    receiptTimeout,
    /** 待云仓收货 */
    waitReceive,
  };
};
