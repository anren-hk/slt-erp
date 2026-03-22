export type StockSyncLogPageDTO = {
  page?: number;
  pageSize?: number;
  startTime?: string;
  endTime?: string;
  shopId?: number;
  platformItemNo?: string;
  platformSkuNo?: string;
  platformItemId?: string;
  platformSkuId?: string;
  createUserId?: string;
  syncType?: number;
  syncWay?: number;
  syncResult?: number;
  tenantId?: string;
};
