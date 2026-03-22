import type { YTRequest } from '@slt/net';
import type {
  RequestPurchaseCollectStatisticsQueryData,
  RequestPurchaseDetailStatisticsQueryData,
  RequestPurchaseHeaderStatisticsQueryData,
  ResponsePurchaseCollectStatisticsData,
  ResponsePurchaseDetailStatisticsData,
  ResponsePurchaseHeaderStatisticsData,
} from './purchaseStatistics.type';
/** ------------------------- -----报表抬头统计信息-------------------------------- */
/** 报表抬头统计信息 */
export const billPurchaseHeaderStatisticsQuery = (
  data?: RequestPurchaseHeaderStatisticsQueryData,
): YTRequest<ResponsePurchaseHeaderStatisticsData> => {
  return {
    url: '/stock/purchase/report/title',
    data,
  };
};

/** --------------------------------采购汇总统计---------------------------------- */
/** 采购汇总统计-统一数据获取 */
export const billPurchaseCollectStatisticsQuery = (
  data?: RequestPurchaseCollectStatisticsQueryData,
): YTRequest<ResponsePurchaseCollectStatisticsData> => {
  return {
    url: '/stock/purchase/report/page',
    data,
  };
};

/** --------------------------------采购明细统计---------------------------------- */
export const billPurchaseDetailStatisticsQuery = (
  data?: RequestPurchaseDetailStatisticsQueryData,
): YTRequest<ResponsePurchaseDetailStatisticsData> => {
  return {
    url: '/stock/purchase/report/detail/page',
    data,
  };
};
