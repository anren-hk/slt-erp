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

type UseCloudWarehouseMethodOptions = {
  startTime: string;
  endTime: string;
};

export const useCloudWarehouseMethod = (
  options: UseCloudWarehouseMethodOptions,
) => {
  const { startTime, endTime } = options;
  const { openTab } = useOpenTab();
  const { activeWarehouse } = useCloudWarehouseConsoleContext();

  const orderManagementTimeValue = {
    timeType: OrderManagementTimeType.创建时间,
    [OrderManagementTimeType.创建时间]: [dayjs(startTime), dayjs(endTime)],
    [`${OrderManagementTimeType.创建时间}Start`]: formatDateAndTime(startTime),
    [`${OrderManagementTimeType.创建时间}End`]: formatDateAndTime(endTime),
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

  /** 接单成功 */
  const handleOrderSuccess = () => {
    handleToOrderManagement({
      ...orderManagementTimeValue,
      ownerWarehouseDockingIdList: [activeWarehouse?.id],
      orderStatusList: [
        OrderStatus.WaitAudit,
        OrderStatus.Exception,
        OrderStatus.Delivering,
        OrderStatus.Delivered,
      ],
    });
  };

  /** 已发货 */
  const handleDelivered = () => {
    handleToOrderManagement({
      ...orderManagementTimeValue,
      ownerWarehouseDockingIdList: [activeWarehouse?.id],
      orderStatusList: [OrderStatus.Delivered],
    });
  };

  /** 待发货 */
  const handleWaitDeliver = () => {
    handleToOrderManagement({
      ...orderManagementTimeValue,
      ownerWarehouseDockingIdList: [activeWarehouse?.id],
      orderStatusList: [
        OrderStatus.WaitAudit,
        OrderStatus.Exception,
        OrderStatus.Delivering,
      ],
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
      ownerWarehouseDockingIdList: [activeWarehouse?.id],
    });
  };

  /** 取消失败 */
  const handleCancelFailure = () => {
    handleToQimenLog({
      createTime: [dayjs(startTime), dayjs(endTime)],
      gmtCreateStart: startTime,
      gmtCreateEnd: endTime,
      warehouseId: activeWarehouse?.warehouseId,
      ownerNo: activeWarehouse?.ownerNo,
      businessType: BusinessTypeEnumEnum.单据取消,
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
      ownerNo: activeWarehouse?.ownerNo,
      businessType: BusinessTypeEnumEnum.发货单确认,
      invokeResult: InvokeResultEnum.失败,
    });
  };

  /** 售后收货失败 */
  const handleReceiveFailure = () => {
    handleToQimenLog({
      createTime: [dayjs(startTime), dayjs(endTime)],
      gmtCreateStart: startTime,
      gmtCreateEnd: endTime,
      warehouseId: activeWarehouse?.warehouseId,
      ownerNo: activeWarehouse?.ownerNo,
      businessType: BusinessTypeEnumEnum.退货入库单确认,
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
      ownerWarehouseDockingIdList: [activeWarehouse?.id],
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
      ownerWarehouseDockingIdList: [activeWarehouse?.id],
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
    /** 接单成功 */
    handleOrderSuccess,
    /** 已发货 */
    handleDelivered,
    /** 待发货 */
    handleWaitDeliver,
    /** 发货即将超时 */
    handleDeliverWillTimeout,
    /** 售后收货失败 */
    handleReceiveFailure,
    /** 取消失败 */
    handleCancelFailure,
    /** 发货失败 */
    handleDeliverFailure,
    /** 待云仓收货 */
    handleWaitCloudWarehouseReceive,
    /** 收货即将超时 */
    handleReceiveWillTimeout,
  };
};
