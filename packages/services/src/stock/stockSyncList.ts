import { net, type YTRequest } from '@slt/net';
import type {
  StockSyncViewListQueryDTO,
  StockSyncListItem,
  BatchModifyItemRequest,
  StockSyncManualSyncRequest,
} from './stockSyncList.interface';
/***
 * 库存同步列表
 */
export const stockSyncList = (
  data?: StockSyncViewListQueryDTO,
): YTRequest<StockSyncListItem> => {
  return {
    url: '/stock/sync/page/item',
    data,
  };
};

/***
 * 手动同步库存
 */
export const stockManualSync = (
  data?: StockSyncManualSyncRequest,
): YTRequest<boolean> => {
  return {
    url: '/stock/sync/manual/item',
    data,
  };
};

/***
 * 批量修改
 */
export const stockSyncBatchUpdate = (
  data?: BatchModifyItemRequest,
): YTRequest<boolean> => {
  return {
    url: '/stock/sync/batch/modify',
    data,
  };
};
