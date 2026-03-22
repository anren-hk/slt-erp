import { BillTypeEnum } from '@slt/utils';

export enum DirectionType {
  入账类型 = 1,
  支出类型 = 2,
}

/** 入账类型 */
export enum EntryChangeType {
  账户充值 = 1,
  充值余额核销 = 2,
  订单退款 = 4,
  信用额度充值 = 5,
  信用额度核销 = 7,
  信用额度退回 = 8,
  解冻信用额度 = 10,
  期初应收 = 11,
  期初预收 = 12,
  调账 = 13,
}

/** 支出类型 */
export enum ExpenditureChangeType {
  账户充值 = 1,
  充值余额核销 = 2,
  订单支付 = 3,
  信用额度削减 = 6,
  信用额度核销 = 7,
  信用额度退回 = 8,
  冻结信用额度 = 9,
  期初应收 = 11,
  期初预收 = 12,
  调账 = 13,
}

export const billTypeOptions = [
  { label: '预付款单', value: BillTypeEnum.预付款单 },
  { label: '预收款单', value: BillTypeEnum.预收款单 },
  { label: '付款单', value: BillTypeEnum.付款单 },
  { label: '收款单', value: BillTypeEnum.收款单 },
  { label: '销售订单', value: BillTypeEnum.销售订单 },
  { label: '信用额度变更单', value: BillTypeEnum.信用额度变更单 },
  { label: '销售出库单', value: BillTypeEnum.销售出库单 },
  { label: '销售退货单', value: BillTypeEnum.销售退货单 },
  { label: '其他收入单', value: BillTypeEnum.其他收入单 },
  { label: '费用单', value: BillTypeEnum.费用单 },
  { label: '期初应收单', value: BillTypeEnum.期初应收单 },
  { label: '调账单', value: BillTypeEnum.调账单 },
];

export const referBillTypeOptions = [
  { label: '预付款单', value: BillTypeEnum.预付款单 },
  { label: '付款单', value: BillTypeEnum.付款单 },
  { label: '销售订单', value: BillTypeEnum.销售订单 },
];
