/**
 * StockSyncItemQuery
 */
export type StockSyncViewListQueryDTO = {
  /**
   * 是否自动上架
   */
  autoCreate?: boolean;
  /**
   * 是否自动同步
   */
  autoSync?: boolean;
  /**
   * 上次同步结果
   */
  lastSyncResult?: number;
  /**
   * 最近同步时间结束
   */
  lastSyncTimeEnd?: string;
  /**
   * 最近同步时间
   */
  lastSyncTimeStart?: string;
  /**
   * 是否在售
   */
  onSale?: number;
  page?: number;
  pageSize?: number;
  /**
   * 平台商品id
   */
  platformItemIds?: string[];
  /**
   * 店铺商品名称
   */
  platformItemName?: string;
  /**
   * 店铺商品编码
   */
  platformItemNoList?: string[];
  platformItemNoListVagueType?: number;
  /**
   * 平台商品规格id
   */
  platformSkuIds?: string[];
  /**
   * 店铺规格编码
   */
  platformSkuNoList?: string[];
  platformSkuNoListVagueType?: number;
  /**
   * 是否预售
   */
  preSale?: boolean;
  /**
   * 店铺Id列表
   */
  shopIdList?: number[];
  /**
   * 是否组合
   */
  type?: number;
  [property: string]: any;
};

// stockSyncList.interface.ts

export interface StockSyncListItem {
  platformLogoUrl: string;
  platformItemImage: string;
  siteShopName: string;
  platformItemNo: string;
  platformItemName: string;
  platformSkuNo: string;
  platformSkuName: string;
  platformState: number;
  matchingType: number;
  matchingStatus: number;
  goodsSkuImage: string;
  goodsItemNo: string;
  goodsItemName: string;
  goodsSkuNo: string;
  goodsSkuName: string;
  platformItemId: string;
  platformSkuId: string;
  goodsSkuId: number;
  goodsId: number;
  shopId: number;
}

export type StockSyncManualSyncRequest = {
  shopId?: number;
  platformSkuIds?: string[];
};

/**
 * BatchModifyItemRequest
 */
export type BatchModifyItemRequest = {
  /**
   * 是否自动上架
   */
  autoCreate?: boolean;
  /**
   * 是否自动同步
   */
  autoSync?: boolean;
  /**
   * 平台sku列表
   */
  platformSkuIds: string[];
  [property: string]: any;
};
