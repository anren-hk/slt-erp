import type { YTRequest } from '@slt/net';
import type {
  OmsIndexSummaryOrderHistoryDataSummaryDTO,
  OmsIndexSummaryOrderHistoryDataSummaryParams,
} from './bossIndex.interface';

// boss首页
export const orderSummaryData = (data: any): YTRequest<any> => {
  return {
    url: '/oms/index/summary/platform/order/summary',
    data,
  };
};
export const orderSummaryDataList = '/oms/index/summary/platform/order/summary';

export const orderHistoryData = (
  data: OmsIndexSummaryOrderHistoryDataSummaryParams,
): YTRequest<OmsIndexSummaryOrderHistoryDataSummaryDTO[]> => {
  return {
    url: '/oms/index/summary/order/history/data/summary',
    data,
  };
};
