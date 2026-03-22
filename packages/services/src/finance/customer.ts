import type { YTRequest } from '@slt/net';

/**查询供应商可用预付款总额 */
export const financeQueryCustomerAccountAdvanceAmount = (
  supplierId: string,
): YTRequest<string> => {
  return {
    method: 'GET',
    url: `/stock/advance/finance/bill/get/advance/amount/${supplierId}`,
  };
};

/**查询供应商此前应收金额 */
export const financeAdvanceFinanceBillGetArrearsAmount = (
  supplierId: string,
): YTRequest<string> => {
  return {
    method: 'GET',
    url: `/stock/advance/finance/bill/get/arrears/amount/${supplierId}`,
  };
};

/** 获取客户预收、预付金额 */
export const financeReceiveAndPaymentBillGetAdvanceAmount = (
  baseInfoId: string,
): YTRequest<string> => {
  return {
    method: 'GET',
    url: `/stock/receive/and/payment/bill/get/advance/amount/${baseInfoId}`,
  };
};

/** 获取客户(分销售、供应商)的此前应收或应付金额 */
export const financeReceiveAndPaymentBillGetArrearsAmount = (
  baseInfoId: string,
): YTRequest<string> => {
  return {
    method: 'GET',
    url: `/stock/receive/and/payment/bill/get/arrears/amount/${baseInfoId}`,
  };
};
