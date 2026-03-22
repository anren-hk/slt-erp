import { msgWarn } from '@slt/base-ui';
import { BillBusinessType, OrderBillBusinessType } from '@slt/utils';

export enum TabsType {
  /**单据明细 */
  ReceiptDetail = '1',
  /**操作日志 */
  OperateLog = '2',
}

export enum ReceiverInfoSelectOptions {
  使用原订单收件人信息 = 'originalReceiverInfo',
  使用新收件人信息 = 'newReceiverInfo',
}

export const tabsTypeOptions = [
  {
    label: '单据明细',
    key: TabsType.ReceiptDetail,
  },
  {
    label: '操作日志',
    key: TabsType.OperateLog,
  },
];

export const initialAmount = {
  costAmount: 0,
  totalAmount: 0,
  discountCostAmount: 0,
  discountTotalAmount: 0,
};

/**默认线下业务 */
export const defaultBusinessType = BillBusinessType.销售出库单线下;

/**订单类型 */
export enum OrderBillBusinessTypeMap {
  '普通订单' = 1,
  '换货订单' = 2,
  '补发订单' = 3,
  '线下订单' = 4,
  '普通订单，供销订单' = 5,
  '普通订单，分销订单' = 6,
  '普通订单，代销订单' = 7,
  '换货订单，供销订单' = 8,
  '换货订单，分销订单' = 9,
  '换货订单，代销订单' = 10,
  '补发订单，供销订单' = 11,
  '补发订单，分销订单' = 12,
  '补发订单，代销订单' = 13,
  '线下订单，供销订单' = 14,
  '线下订单，分销订单' = 15,
  '线下订单，代销订单' = 16,
}

export const getIsOnlineOrder = (
  businessTyp: OrderBillBusinessType,
  isQimenSupplier: boolean,
  isOnlineDistributor: boolean,
) => {
  //如果是分销、代销、供销并且数不是奇门供应商或者是线上分销商，则返回true
  const isGDF = [
    OrderBillBusinessType.普通订单代销订单,
    OrderBillBusinessType.换货订单代销订单,
    OrderBillBusinessType.补发订单代销订单,
    OrderBillBusinessType.线下订单代销订单,
    OrderBillBusinessType.普通订单分销订单,
    OrderBillBusinessType.换货订单分销订单,
    OrderBillBusinessType.补发订单分销订单,
    OrderBillBusinessType.线下订单分销订单,
    OrderBillBusinessType.普通订单供销订单,
    OrderBillBusinessType.换货订单供销订单,
    OrderBillBusinessType.补发订单供销订单,
    OrderBillBusinessType.线下订单供销订单,
  ];
  if (
    isGDF.includes(businessTyp) &&
    (!isQimenSupplier || isOnlineDistributor)
  ) {
    return true;
  }

  msgWarn('当前售后单，无关联的线上分销商或供应商，无需录入！');
  return false;
};
