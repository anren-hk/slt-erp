/**
 * 单据收付款统计 - 常量定义
 */

/** 结算状态枚举 */
export enum SettlementStatusEnum {
  /** 未结算 */
  Unsettled = 1,
  /** 部分结算 */
  PartialSettled = 2,
  /** 已结算 */
  Settled = 3,
}

/** 结算状态选项 */
export const settlementStatusOptions = [
  { label: '未结算', value: SettlementStatusEnum.Unsettled },
  { label: '部分结算', value: SettlementStatusEnum.PartialSettled },
  { label: '已结算', value: SettlementStatusEnum.Settled },
];

/** 内部订单号类型枚举 */
export enum OrderNoTypeEnum {
  /** 原始订单号 */
  Original = 'original',
  /** 内部订单号 */
  Internal = 'internal',
  /** 关联售后订单号 */
  AfterSale = 'afterSale',
}

/** 内部订单号类型选项 */
export const orderNoTypeOptions = [
  { label: '原始订单号', value: OrderNoTypeEnum.Original },
  { label: '内部订单号', value: OrderNoTypeEnum.Internal },
  { label: '关联售后订单号', value: OrderNoTypeEnum.AfterSale },
];
