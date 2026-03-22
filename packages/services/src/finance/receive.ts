import type { YTRequest } from '@slt/net';
import type { CommonRecord } from '@slt/base-utils';
import type { FinanceBillReviewParams } from './advance.interface';
import type { CheckResultParams } from '../bill/purchase.interface';
import type { FinanceBillDetailDTO } from './account.interface';

/** 收、付款单审核前校验 */
export const financeReceiveAndPaymentBillCheckReview = (
  data: FinanceBillReviewParams,
): YTRequest<CheckResultParams> => {
  return {
    url: '/stock/receive/and/payment/bill/check/review',
    data,
  };
};

/** 收、付款单审核通过、拒绝 */
export const financeReceiveAndPaymentBillReview = (
  data: FinanceBillReviewParams,
): YTRequest<boolean> => {
  return {
    url: '/stock/receive/and/payment/bill/review',
    data,
  };
};

/**查询收付款单差异 */
export const financeReceiveAndPaymentBillQuerySynergyDiff = (
  id: string,
): YTRequest<CheckResultParams> => {
  return {
    url: `/stock/receive/and/payment/bill/query/synergy/diff/${id}`,
    method: 'GET',
  };
};

/**查询收收付款明细 */
export const receiveAndPaymentBillQueryDetail = (data: {
  id: string;
}): YTRequest<FinanceBillDetailDTO[]> => {
  return {
    url: '/stock/receive/and/payment/bill/query/detail',
    data,
  };
};

/**查询收付款结算明细 */
export const receiveAndPaymentBillQueryBusinessDetail = (data: {
  id: string;
}): YTRequest<FinanceBillDetailDTO[]> => {
  return {
    url: '/stock/receive/and/payment/bill/query/business/detail',
    data,
  };
};

/** 收、付款单审核通过、拒绝 */
export const financeReceiveAndPaymentBillReviewV2 = (
  data: FinanceBillReviewParams,
): YTRequest<{
  billId?: string;
  taskId?: string;
}> => {
  return {
    url: '/stock/receive/and/payment/bill/review/v2',
    data,
  };
};

//统计单据合计金额
export const financeReceiveAndPaymentBillStatisticsAmount = (
  data: CommonRecord,
): YTRequest<{
  // 总金额
  totalAmount?: number;
  // 已分配金额
  allocatedAmount?: number;
  // 待分配金额
  waitAllocatedAmount?: number;
}> => {
  return {
    url: '/stock/receive/and/payment/bill/statistics/amount',
    data,
  };
};

/** 查询任务是否完成url */
export const stockReceiveAndPaymentBillQueryTaskProgressUrl =
  '/stock/receive/and/payment/bill/query/task/progress';
