import type { RowOrderDTO } from './OrderDataSummary';

export enum DateTypeEnum {
  '昨日' = 1,
  '近7日' = 2,
  '近一月' = 3,
}
export enum OrderTypeEnum {
  '自营订单' = 1,
  '分销订单' = 2,
  '代销订单' = 3,
  '供销订单' = 4,
  '原始订单' = 5,
}

export const orderTypeIconEnum = {
  [OrderTypeEnum.自营订单]: 'icon-icon_ziying',
  [OrderTypeEnum.分销订单]: 'icon-icon_fenxiao1',
  [OrderTypeEnum.代销订单]: 'icon-icon_daixiao',
  [OrderTypeEnum.供销订单]: 'icon-icon_gonghuo',
  [OrderTypeEnum.原始订单]: 'icon-icon_heji',
};

export const initOrderData: RowOrderDTO[] = [
  {
    orderType: OrderTypeEnum.自营订单,
    data: {
      orderCount: 0,
      deliveryCount: 0,
      saleAmount: 0,
    },
    levelTwoTips:
      '统计自营订单【订单状态不包含“已取消”】的订单累计商家实收金额',
    tips: (
      <div>
        统计所有客户自己销售且发货的订单，即【订单处理】中以下业务类型的数据：
        <div>- 普通订单，换货订单，补发订单，线下订单</div>
      </div>
    ),
  },
  {
    orderType: OrderTypeEnum.分销订单,
    data: {
      orderCount: 0,
      deliveryCount: 0,
      saleAmount: 0,
    },
    levelTwoTips:
      '统计分销订单【订单状态不包含“已取消”】的订单累计商家实收金额',
    tips: (
      <div>
        统计所有客户的下游分销商销售推单，但是需要客户上游供应商发货的订单，即【订单处理】中以下业务类型的数据：
        <div>- 普通订单，代销订单</div>
        <div>- 换货订单，代销订单</div>
        <div>- 补发订单，代销订单</div>
        <div>- 线下订单，代销订单</div>
      </div>
    ),
  },
  {
    orderType: OrderTypeEnum.代销订单,
    data: {
      orderCount: 0,
      deliveryCount: 0,
      saleAmount: 0,
    },
    levelTwoTips:
      '统计代销订单【订单状态不包含“已取消”】的订单累计商家实收金额',
    tips: (
      <div>
        统计所有客户下游分销商销售推单，需要客户自己发货的订单，即【订单处理】中以下业务类型的数据：
        <div>- 普通订单，供销订单</div>
        <div>- 换货订单，供销订单</div>
        <div>- 补发订单，供销订单</div>
        <div>- 线下订单，供销订单</div>
      </div>
    ),
  },
  {
    orderType: OrderTypeEnum.供销订单,
    data: {
      orderCount: 0,
      deliveryCount: 0,
      saleAmount: 0,
    },
    levelTwoTips:
      '统计供销订单【订单状态不包含“已取消”】的订单累计商家实收金额',
    tips: (
      <div>
        统计所有客户下游分销商销售推单，需要客户自己发货的订单，即【订单处理】中以下业务类型的数据：
        <div>- 普通订单，供销订单</div>
        <div>- 换货订单，供销订单</div>
        <div>- 补发订单，供销订单</div>
        <div>- 线下订单，供销订单</div>
      </div>
    ),
  },
  {
    orderType: OrderTypeEnum.原始订单,
    data: {
      orderCount: 0,
      deliveryCount: 0,
      saleAmount: 0,
    },
    levelTwoTips:
      '统计所有客户的原始订单，且订单状态不包含“交易关闭”的订单“商家实收”金额合计',
    tips: '统计所有客户的原始订单，且订单状态不包含“交易关闭”的订单数据',
  },
];
