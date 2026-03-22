import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import { formatDateAndTime, type CommonRecord } from '@slt/base-utils';
import { useCloudWarehouseConsoleContext } from '../context/store';
import dayjs from 'dayjs';
import {
  OrderManagementTimeType,
  OrderStatus,
} from '@/pages/order/orderManagement/constants';
import {
  BusinessTypeEnumEnum,
  InvokeResultEnum,
} from '@/pages/qimenLogScreen/useQimenLogScreen';
import {
  AfterSaleStatusType,
  AfterSaleTimeType,
  ReturnGoodsStatusType,
  SystemAfterSaleType,
} from '@/pages/afterSaleOrderManagement/afterSaleOrderList/constants';
import { TimeoutPeriodOptions } from '@slt/utils';

type UseOwnerWarehouseMethodOptions = {
  startTime: string;
  endTime: string;
};

export const useOwnerWarehouseMethod = (
  options: UseOwnerWarehouseMethodOptions,
) => {
  const { startTime, endTime } = options;
  const { openTab } = useOpenTab();
  const { activeWarehouse } = useCloudWarehouseConsoleContext();

  const orderManagementTimeValue = {
    timeType: OrderManagementTimeType.付款时间,
    [OrderManagementTimeType.付款时间]: [dayjs(startTime), dayjs(endTime)],
    [`${OrderManagementTimeType.付款时间}Start`]: formatDateAndTime(startTime),
    [`${OrderManagementTimeType.付款时间}End`]: formatDateAndTime(endTime),
  };

  const handleToOrderManagement = (tabSearch: CommonRecord) => {
    openTab(routerMap.orderManagement.route, {
      tabSearch,
    });
  };

  const handleToQimenLog = (tabSearch: CommonRecord) => {
    openTab(routerMap.qimenLog.route, {
      tabSearch,
    });
  };

  const handleToAfterSale = (tabSearch: CommonRecord) => {
    openTab(routerMap.afterSaleOrderList.route, {
      tabSearch,
    });
  };

  /** 待审核推送 */
  const handleWaitReviewPush = () => {
    handleToOrderManagement({
      ...orderManagementTimeValue,
      orderStatusList: [OrderStatus.WaitAudit, OrderStatus.Exception],
      warehouseIdList: [activeWarehouse?.warehouseId],
    });
  };

  /** 已推送 */
  const handlePushed = () => {
    handleToOrderManagement({
      ...orderManagementTimeValue,
      orderStatusList: [OrderStatus.Delivering, OrderStatus.Delivered],
      warehouseIdList: [activeWarehouse?.warehouseId],
    });
  };

  /** 待云仓发货 */
  const handleWaitCloudWarehouseDelivery = () => {
    handleToOrderManagement({
      ...orderManagementTimeValue,
      orderStatusList: [OrderStatus.Delivering],
      warehouseIdList: [activeWarehouse?.warehouseId],
    });
  };

  /** 已发货 */
  const handleDelivered = () => {
    handleToOrderManagement({
      ...orderManagementTimeValue,
      orderStatusList: [OrderStatus.Delivered],
      warehouseIdList: [activeWarehouse?.warehouseId],
    });
  };

  /** 发货即将超时 */
  const handleDeliverWillTimeout = () => {
    handleToOrderManagement({
      leftProcessQueryType: TimeoutPeriodOptions['6小时'],
      orderStatusList: [
        OrderStatus.WaitAudit,
        OrderStatus.Exception,
        OrderStatus.Delivering,
      ],
      warehouseIdList: [activeWarehouse?.warehouseId],
    });
  };

  /** 订单推单失败 */
  const handleOrderPushFailure = () => {
    handleToQimenLog({
      createTime: [dayjs(startTime), dayjs(endTime)],
      gmtCreateStart: startTime,
      gmtCreateEnd: endTime,
      warehouseId: activeWarehouse?.warehouseId,
      businessType: BusinessTypeEnumEnum.发货单创建,
      invokeResult: InvokeResultEnum.失败,
    });
  };

  /** 售后推单失败 */
  const handleAfterSalePushFailure = () => {
    handleToQimenLog({
      createTime: [dayjs(startTime), dayjs(endTime)],
      gmtCreateStart: startTime,
      gmtCreateEnd: endTime,
      warehouseId: activeWarehouse?.warehouseId,
      businessType: BusinessTypeEnumEnum.退货入库单创建,
      invokeResult: InvokeResultEnum.失败,
    });
  };

  /** 发货失败 */
  const handleDeliverFailure = () => {
    handleToQimenLog({
      createTime: [dayjs(startTime), dayjs(endTime)],
      gmtCreateStart: startTime,
      gmtCreateEnd: endTime,
      warehouseId: activeWarehouse?.warehouseId,
      businessType: BusinessTypeEnumEnum.发货单确认,
      invokeResult: InvokeResultEnum.失败,
    });
  };

  /** 取消失败 */
  const handleCancelFailure = () => {
    handleToQimenLog({
      createTime: [dayjs(startTime), dayjs(endTime)],
      gmtCreateStart: startTime,
      gmtCreateEnd: endTime,
      warehouseId: activeWarehouse?.warehouseId,
      businessType: BusinessTypeEnumEnum.单据取消,
      invokeResult: InvokeResultEnum.失败,
    });
  };

  /** 待云仓收货 */
  const handleWaitCloudWarehouseReceive = () => {
    handleToAfterSale({
      timeType: AfterSaleTimeType.申请时间,
      [AfterSaleTimeType.申请时间]: [dayjs(startTime), dayjs(endTime)],
      [`${AfterSaleTimeType.申请时间}Start`]: formatDateAndTime(startTime),
      [`${AfterSaleTimeType.申请时间}End`]: formatDateAndTime(endTime),
      refundWarehouseIdList: [activeWarehouse?.warehouseId],
      afterSaleStatusList: [
        AfterSaleStatusType.待审核,
        AfterSaleStatusType.已审核,
      ],
      afterSaleTypeList: [
        SystemAfterSaleType.退货退款,
        SystemAfterSaleType.换货,
      ],
      returnStatusList: [ReturnGoodsStatusType.卖家未收货],
    });
  };

  /** 收货即将超时 */
  const handleReceiveWillTimeout = () => {
    handleToAfterSale({
      leftProcessQueryType: TimeoutPeriodOptions['6小时'],
      refundWarehouseIdList: [activeWarehouse?.warehouseId],
      afterSaleStatusList: [
        AfterSaleStatusType.待审核,
        AfterSaleStatusType.已审核,
      ],
      afterSaleTypeList: [
        SystemAfterSaleType.退货退款,
        SystemAfterSaleType.换货,
      ],
      returnStatusList: [ReturnGoodsStatusType.卖家未收货],
    });
  };

  return {
    /** 待审核推送 */
    handleWaitReviewPush,
    /** 已推送 */
    handlePushed,
    /** 待云仓发货 */
    handleWaitCloudWarehouseDelivery,
    /** 已发货 */
    handleDelivered,
    /** 发货即将超时 */
    handleDeliverWillTimeout,
    /** 订单推单失败 */
    handleOrderPushFailure,
    /** 取消失败 */
    handleCancelFailure,
    /** 售后推单失败 */
    handleAfterSalePushFailure,
    /** 发货失败 */
    handleDeliverFailure,
    /** 待云仓收货 */
    handleWaitCloudWarehouseReceive,
    /** 收货即将超时 */
    handleReceiveWillTimeout,
  };
};
