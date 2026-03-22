import { formatDateAndTime } from '@slt/base-utils';
import {
  OrderBillBusinessType,
  ReverseOrderBillBusinessMapping,
  AfterSalesBusinessType,
  CreateBusinessType,
} from '@slt/utils';
import { AfterSaleBillStatusEnum, AfterSalesReturnedStatus } from './types';
/**格式化查询项传参 */
export const onFormatParamsCommon = (key: string, value: string | string[]) => {
  return {
    [key]: value ? value : undefined,
  };
};

/**格式化日期查询项传参 */
export const onFormatTimeRange = (key: string, time: Date[]) => {
  const [start, end] = time;
  return {
    [`${key}Start`]: start ? formatDateAndTime(start) : undefined,
    [`${key}End`]: end ? formatDateAndTime(end) : undefined,
  };
};

/***获取提交文案
 * 订单类型：自营/供销 && 售后类型：退货退款&换货【保存并确认收货】
 *
 * 订单类型：分销/代销 保存并推送供应商
 *
 */
export const getSubmitText = (businessType?: OrderBillBusinessType) => {
  const saveAndConfirmReceiveGoods = [
    OrderBillBusinessType.换货订单供销订单,
    OrderBillBusinessType.补发订单供销订单,
    OrderBillBusinessType.普通订单,
    OrderBillBusinessType.换货订单,
    OrderBillBusinessType.补发订单,
    OrderBillBusinessType.普通订单供销订单,
    OrderBillBusinessType.线下订单,
    OrderBillBusinessType.线下订单供销订单,
  ];
  const saveAndPushSupplier = [
    OrderBillBusinessType.普通订单分销订单,
    OrderBillBusinessType.普通订单代销订单,
    OrderBillBusinessType.换货订单分销订单,
    OrderBillBusinessType.换货订单代销订单,
    OrderBillBusinessType.补发订单分销订单,
    OrderBillBusinessType.补发订单代销订单,
    OrderBillBusinessType.线下订单分销订单,
    OrderBillBusinessType.线下订单代销订单,
  ];
  if (!businessType) {
    return [];
  }
  if (businessType && saveAndConfirmReceiveGoods.includes(businessType)) {
    return ['saveAndConfirmReceiveGoods'];
  }
  if (saveAndPushSupplier.includes(businessType)) {
    return ['saveAndPushSupplier'];
  }
};

/***判断是否可以更换售后类型 */
export const canExchangeAfterSaleType = (params: {
  markList?: string[];
  afterSaleStatus: AfterSaleBillStatusEnum;
  afterSaleType?: AfterSalesBusinessType;
}) => {
  const { markList, afterSaleStatus, afterSaleType } = params;
  if (
    markList?.includes('发货前售后') &&
    afterSaleStatus === AfterSaleBillStatusEnum.HasAudit &&
    afterSaleType === AfterSalesBusinessType.退款
  ) {
    return true;
  }
  if (afterSaleStatus === AfterSaleBillStatusEnum.WaitAudit) {
    return true;
  }
  return false;
};

export const formatApplyNumber = (
  applyNumberProps: string | number | undefined,
): number => {
  const applyNumber = Number(applyNumberProps);
  if (applyNumber > 0) {
    return applyNumber;
  }

  return 1;
};

/***是否可以编辑售后金额
 * 针对普通、分销类型，退货退款、拒收退货、换货的售后单
 * 退货退款、拒收退货，需要满足以下全部条件：
 *  1、退货状态≠卖家已收货（含全部收货和部分收货）。
 * 换货，需要满足以下全部条件：
 *  1、 退货状态≠卖家已收货（含全部收货和部分收货）。
 *  2、 未生成换货订单。
 */
export const canEditAfterSaleAmount = (params: {
  //售后单状态
  afterSaleStatus: AfterSaleBillStatusEnum;
  //退货状态
  returnStatus?: AfterSalesReturnedStatus;
  //售后类型
  afterSaleType?: AfterSalesBusinessType;
  //换货订单
  reissueSaleOrderId?: string;
  //原单售后类型
  businessType?: OrderBillBusinessType;
}) => {
  const {
    returnStatus,
    afterSaleStatus,
    afterSaleType,
    reissueSaleOrderId,
    businessType,
  } = params;
  const originalBusinessType =
    ReverseOrderBillBusinessMapping[businessType || 1];
  // 卖家已收货
  const isReceived = [
    AfterSalesReturnedStatus.SellerHasReceiveGoods,
    AfterSalesReturnedStatus.SellerAllReceived,
    AfterSalesReturnedStatus.SellerPartReceived,
  ].includes(returnStatus || AfterSalesReturnedStatus.SellerNotGoods);
  if (afterSaleType === AfterSalesBusinessType.补发) {
    return false;
  }
  if (
    afterSaleType === AfterSalesBusinessType.退款 &&
    afterSaleStatus === AfterSaleBillStatusEnum.WaitAudit
  ) {
    return true;
  }
  if (
    originalBusinessType !== CreateBusinessType.普通 &&
    originalBusinessType !== CreateBusinessType.分销
  ) {
    return false;
  }
  // 退货退款、拒收退货
  if (
    afterSaleType === AfterSalesBusinessType.退货 ||
    afterSaleType === AfterSalesBusinessType.拒收退货
  ) {
    return !isReceived;
  }

  // 换货
  if (afterSaleType === AfterSalesBusinessType.换货) {
    return !isReceived && !reissueSaleOrderId;
  }

  return false;
};
