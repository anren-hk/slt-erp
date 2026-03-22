import {
  OrderManagementTimeType,
  OrderStatus,
  businessTypeOptions,
} from '@/pages/order/orderManagement/constants';
import { formatDateAndTime } from '@slt/base-utils';
import dayjs from 'dayjs';

export enum OrderTypeEnum {
  '自营订单' = 1,
  '分销订单' = 2,
  '代销订单' = 3,
  '供销订单' = 4,
}

export const orderTypeIconEnum = {
  [OrderTypeEnum.自营订单]: 'icon-icon_ziying',
  [OrderTypeEnum.分销订单]: 'icon-icon_fenxiao1',
  [OrderTypeEnum.代销订单]: 'icon-icon_daixiao',
  [OrderTypeEnum.供销订单]: 'icon-icon_gonghuo',
};

/**
 * 订单状态参数
 */
const orderStatusParams = [
  OrderStatus.WaitPay,
  OrderStatus.WaitAudit,
  OrderStatus.ProcessingPayment,
  OrderStatus.Exception,
  OrderStatus.Delivering,
  OrderStatus.Delivered,
];

const getBusinessTypeValues = (businessTypes: string[]): string[] => {
  const result: string[] = [];

  businessTypes.forEach((type) => {
    const foundOption = businessTypeOptions.find(
      (option) => option.key === type,
    );
    if (foundOption) {
      result.push(foundOption.value);
    }
  });

  return result;
};

const orderManagementTimeValue = {
  timeType: OrderManagementTimeType.下单时间,
  [OrderManagementTimeType.下单时间]: [dayjs().startOf('day'), dayjs()],
  [`${OrderManagementTimeType.下单时间}Start`]: formatDateAndTime(
    dayjs().startOf('day'),
  ),
  [`${OrderManagementTimeType.下单时间}End`]: formatDateAndTime(dayjs()),
};

export const initSecondTodayRealTimeData = [
  {
    orderType: OrderTypeEnum.自营订单,
    pageParams: {
      orderPageParams: {
        businessTypeList: getBusinessTypeValues([
          '普通订单',
          '换货订单',
          '补发订单',
          '线下订单',
        ]),
        orderStatusList: orderStatusParams,
        ...orderManagementTimeValue,
      },
      deliveryPageParams: {
        businessTypeList: getBusinessTypeValues([
          '普通订单',
          '换货订单',
          '补发订单',
          '线下订单',
        ]),
        orderStatusList: [OrderStatus.Delivered],
        ...orderManagementTimeValue,
      },
      saleAmountPageParams: {
        timeType: OrderManagementTimeType.下单时间,
        businessTypeList: getBusinessTypeValues([
          '普通订单',
          '换货订单',
          '补发订单',
          '线下订单',
        ]),
        orderStatusList: [
          OrderStatus.WaitPay,
          OrderStatus.WaitAudit,
          OrderStatus.Exception,
          OrderStatus.Delivering,
          OrderStatus.Delivered,
        ],
      },
    },
    tips: (
      <div>
        统计自己销售且发货的订单，即【订单处理】中以下业务类型为【普通订单+换货订单+补发订单+线下订单】的订单数据
      </div>
    ),
    levelTwoTips: {
      orderCount: <div>统计自营订单【订单状态不包含“已取消”】的订单数量</div>,
      deliveryCount: <div>统计自营订单【订单状态 = 已发货】的订单数量 </div>,
      saleAmount: (
        <div>统计自营订单【订单状态不包含“已取消”】的订单累计商家实收金额</div>
      ),
    },
    data: {
      orderCount: 0,
      deliveryCount: 0,
      saleAmount: 0,
    },
  },
  {
    orderType: OrderTypeEnum.分销订单,
    pageParams: {
      orderPageParams: {
        businessTypeList: getBusinessTypeValues([
          '普通订单,分销订单',
          '换货订单,分销订单',
          '补发订单,分销订单',
          '线下订单,分销订单',
        ]),
        orderStatusList: orderStatusParams,
        ...orderManagementTimeValue,
      },
      deliveryPageParams: {
        businessTypeList: getBusinessTypeValues([
          '普通订单,分销订单',
          '换货订单,分销订单',
          '补发订单,分销订单',
          '线下订单,分销订单',
        ]),
        orderStatusList: [OrderStatus.Delivered],
        ...orderManagementTimeValue,
      },
      saleAmountPageParams: {
        timeType: OrderManagementTimeType.下单时间,
        businessTypeList: getBusinessTypeValues([
          '普通订单,分销订单',
          '换货订单,分销订单',
          '补发订单,分销订单',
          '线下订单,分销订单',
        ]),
        orderStatusList: [
          OrderStatus.WaitPay,
          OrderStatus.WaitAudit,
          OrderStatus.Exception,
          OrderStatus.Delivering,
          OrderStatus.Delivered,
        ],
      },
    },
    levelTwoTips: {
      orderCount: <div>统计分销订单【订单状态不包含“已取消”】的订单数量 </div>,
      deliveryCount: <div>统计分销订单【订单状态 = 已发货】的订单数量 </div>,
      saleAmount: (
        <div>统计分销订单【订单状态不包含“已取消”】的订单累计商家实收金额</div>
      ),
    },
    tips: (
      <div>
        统计自己销售，但是需要上游供应商发货的订单，即【订单处理】中业务类型为【普通订单,分销订单+换货订单,分销订单+补发订单,分销订单+线下订单,分销订单】的订单数据
      </div>
    ),
    data: {
      orderCount: 0,
      deliveryCount: 0,
      saleAmount: 0,
    },
  },
  {
    orderType: OrderTypeEnum.代销订单,
    pageParams: {
      orderPageParams: {
        businessTypeList: getBusinessTypeValues([
          '普通订单,代销订单',
          '换货订单,代销订单',
          '补发订单,代销订单',
          '线下订单,代销订单',
        ]),
        orderStatusList: orderStatusParams,
        ...orderManagementTimeValue,
      },
      deliveryPageParams: {
        businessTypeList: getBusinessTypeValues([
          '普通订单,代销订单',
          '换货订单,代销订单',
          '补发订单,代销订单',
          '线下订单,代销订单',
        ]),
        orderStatusList: [OrderStatus.Delivered],
        ...orderManagementTimeValue,
      },
      saleAmountPageParams: {
        timeType: OrderManagementTimeType.下单时间,
        businessTypeList: getBusinessTypeValues([
          '普通订单,代销订单',
          '换货订单,代销订单',
          '补发订单,代销订单',
          '线下订单,代销订单',
        ]),
        orderStatusList: [
          OrderStatus.WaitPay,
          OrderStatus.WaitAudit,
          OrderStatus.Exception,
          OrderStatus.Delivering,
          OrderStatus.Delivered,
        ],
      },
    },
    levelTwoTips: {
      orderCount: <div>统计代销订单【订单状态不包含“已取消”】的订单数量 </div>,
      deliveryCount: <div>统计代销订单【订单状态 = 已发货】的订单数量 </div>,
      saleAmount: (
        <div>统计代销订单【订单状态不包含“已取消”】的订单累计商家实收金额</div>
      ),
    },
    tips: (
      <div>
        统计下游分销商销售推单，但是需要上游供应商发货的订单，即【订单处理】中业务类型为【普通订单,代销订单+换货订单,代销订单+补发订单,代销订单+线下订单,代销订单】的订单数据
      </div>
    ),
    data: {
      orderCount: 0,
      deliveryCount: 0,
      saleAmount: 0,
    },
  },
  {
    levelTwoTips: {
      orderCount: <div>统计供销订单【订单状态不包含“已取消”】的订单数量 </div>,
      deliveryCount: <div>统计供销订单【订单状态 = 已发货】的订单数量 </div>,
      saleAmount: (
        <div>统计供销订单【订单状态不包含“已取消”】的订单累计商家实收金额</div>
      ),
    },
    tips: (
      <div>
        统计下游分销商销售推单，需要自己发货的订单，即【订单处理】中业务类型为【普通订单,供销订单+换货订单,供销订单+补发订单,供销订单+线下订单,供销订单】的订单数据
      </div>
    ),
    orderType: OrderTypeEnum.供销订单,
    pageParams: {
      orderPageParams: {
        businessTypeList: getBusinessTypeValues([
          '普通订单,供销订单',
          '换货订单,供销订单',
          '补发订单,供销订单',
          '线下订单,供销订单',
        ]),
        orderStatusList: orderStatusParams,
        ...orderManagementTimeValue,
      },
      deliveryPageParams: {
        businessTypeList: getBusinessTypeValues([
          '普通订单,供销订单',
          '换货订单,供销订单',
          '补发订单,供销订单',
          '线下订单,供销订单',
        ]),
        orderStatusList: [OrderStatus.Delivered],
        ...orderManagementTimeValue,
      },
      saleAmountPageParams: {
        timeType: OrderManagementTimeType.下单时间,
        businessTypeList: getBusinessTypeValues([
          '普通订单,供销订单',
          '换货订单,供销订单',
          '补发订单,供销订单',
          '线下订单,供销订单',
        ]),
        orderStatusList: [
          OrderStatus.WaitPay,
          OrderStatus.WaitAudit,
          OrderStatus.Exception,
          OrderStatus.Delivering,
          OrderStatus.Delivered,
        ],
      },
    },
    data: {
      orderCount: 0,
      deliveryCount: 0,
      saleAmount: 0,
    },
  },
];
