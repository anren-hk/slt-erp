import { net, type YTRequest } from '@slt/net';
import type { StockSyncLogPageDTO } from './stockSync.interface';
/***
 * 库存同步规则列表
 */
export const stockSyncLogListQuery = (
  data?: StockSyncLogPageDTO,
): YTRequest<StockSyncLogPageDTO> => {
  return {
    url: '/stock/sync/page/log',
    data,
  };
};
