import type { YTRequest } from '@slt/net';
import type { AddSaleBillParams } from './sale.interface';
import type { SalesReturnConnectBill } from './salesReturn.interface';

/**
 * 业务类型下拉接口
 * 销售退货单为XT5000
 */
export const billSalesReturnBusinessType = (params?: {
  billType: string;
}): YTRequest<Record<string, string>> => {
  return {
    url: `/stock/bill/business/types/${params?.billType}`,
    data: params,
    method: 'get',
  };
};

/***保存退货单 */
export const billSalesReturnSave = (
  params?: AddSaleBillParams,
): YTRequest<Record<string, string>> => {
  return {
    url: `/stock/sale/bill/create`,
    data: params,
  };
};

/***退货单关联单据 */
export const billSalesReturnConnectBillQuery = (params?: {
  billId: string;
}): YTRequest<SalesReturnConnectBill[]> => {
  return {
    url: `/stock/sale/bill/query/resource/bill`,
    data: params,
  };
};
