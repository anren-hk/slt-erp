/**
 * 单据收付款统计 - API接口
 * TODO-hyi v1.9 等待联调
 */

import type { YTRequest } from '@slt/net';
import type {
  BillReceiptPaymentStatisticsPageParams,
  BillReceiptPaymentStatisticsDTO,
  SettlementDetailPageParams,
  SettlementDetailDTO,
} from './billReceiptPayment.interface';

/** 单据收付款统计列表 */
export const financeBillReceiptPaymentStatisticsPage = (
  data?: BillReceiptPaymentStatisticsPageParams,
): YTRequest<BillReceiptPaymentStatisticsDTO> => {
  return {
    url: '/stock/contrast/receive/payment/statistics',
    data,
  };
};
/** 结算详情列表 */
export const financeSettlementDetailPage = (
  data: SettlementDetailPageParams,
): YTRequest<SettlementDetailDTO> => {
  return {
    url: '/stock/contrast/receive/payment/statistics/detail',
    data,
    method: 'GET',
  };
};
