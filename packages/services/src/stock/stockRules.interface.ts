/**
 * StockSyncRuleListRequest
 */
export type StockSyncRuleRequest = {
  page?: number;
  pageSize?: number;
  createTimeStart?: string;
  createTimeEnd?: string;
  ruleName?: string;
  skuNo?: string;
  skuNoList?: string[];
  skuNoVagueType?: number[];
  spuNo?: string;
  spuNoList?: string[];
  spNoVagueType?: number;
  effectStatus?: number;
  shopIds?: string[];
  distributorIds?: string[];
  enable?: boolean;
};

/**
 * StockSyncRuleRequest
 */
export interface StockSyncRuleCreateOrUpdateRequest {
  /**
   * 是否全部分销商
   */
  allDistributors?: boolean;
  /**
   * 是否全部店铺
   */
  allShops?: boolean;
  /**
   * 商品分类编码列表
   */
  categoryIds?: number[];
  /**
   * 分销商租户id列表
   */
  distributorIds?: string[];
  /**
   * 生效结束时间
   */
  effectTimeEnd?: string;
  /**
   * 生效开始时间
   */
  effectTimeStart?: string;
  /**
   * 是否启用
   */
  enable?: boolean | number;
  /**
   * 主键ID
   */
  id?: number;
  /**
   * 是否长期有效
   */
  longTerm?: boolean;
  /**
   * 优先级 数字越小优先级越高
   */
  priority?: number;
  /**
   * 商品标签列表
   */
  productTags?: number[];
  /**
   * 规则名称
   */
  ruleName?: string;
  /**
   * 店铺id列表
   */
  shopIds?: string[];
  /**
   * 规格编码列表
   */
  skuNos?: string[];
  /**
   * spu编码列表
   */
  spuNos?: string[];
  /**
   * 同步比例固定值
   */
  stockSyncFixed?: number;
  /**
   * 预售商品同步比例固定值
   */
  stockSyncFixedPre?: number;
  /**
   * 库存最小值，低于该值同步为0
   */
  stockSyncMin?: number;
  /**
   * 同步比例百分比 例如80%存储的是80
   */
  stockSyncPercent?: number;
  /**
   * 预售商品同步比例百分比 例如80%存储的是80
   */
  stockSyncPercentPre?: number;
  /**
   * 供应商租户id列表
   */
  supplierIds?: number[];
  /**
   * 是否同步至平台预售商品
   */
  syncPre?: boolean;
  /**
   * 仓库id列表
   */
  warehouseIds?: number[];
  [property: string]: any;
}
/**
 * BatchEnableDisableRequest
 */
export type BatchEnableDisableRequest = {
  enable: boolean;
  ids?: string[];
};

/*** IdRequest
 */
export type BatchDeleteStockSyncRuleRequest = {
  id?: string;
  source?: number;
};

export interface StockRulesSyncPageDTO {
  id: string;
  ruleName: string;
  priority: number;
  enable: boolean;
  longTerm: boolean;
  effectTimeStart: string;
  effectTimeEnd: string;
  effectStatus: number;
  stockSyncPercent: number;
  stockSyncFixed: number;
  syncPre: boolean;
  stockSyncPercentPre: number;
  stockSyncFixedPre: number;
  stockSyncMin: number;
  skuNos: string[];
  spuNos: string[];
  distributorList: StockRulesSyncDistributor[];
  supplierList: StockRulesSyncSupplier[];
  tagList: StockRulesSyncTag[];
  shopList: StockRulesSyncShop[];
  warehouseList: StockRulesSyncWarehouse[];
  categoryList: StockRulesSyncCategory[];
}

interface StockRulesSyncDistributor {
  id: number;
  gmtCreate: string;
  gmtModified: string;
  enable: boolean;
  delete: boolean;
  createUserId: number;
  createUserName: string;
  modifiedUserId: number;
  modifiedUserName: string;
  tenantId: number;
  merchantType: number;
  merchantCustomName: string;
  merchantNo: string;
  merchantShortName: string;
  spellCode: string;
  saleId: number;
  saleName: string;
  remark: string;
  source: number;
  sourceDesc: string;
  distributorLevel: number;
  totalAdvancePaymentAmount: number;
  merchantCustomerType: number;
  settlementRule: number;
  settlementRuleVal: number;
  creditEnable: boolean;
  controlCredit: boolean;
  totalCreditLimit: number;
  billSynergy: boolean;
  allowGetAccountInfo: boolean;
}

interface StockRulesSyncSupplier {
  id: number;
  gmtCreate: string;
  gmtModified: string;
  enable: boolean;
  delete: boolean;
  createUserId: number;
  createUserName: string;
  modifiedUserId: number;
  modifiedUserName: string;
  tenantId: number;
  merchantType: number;
  merchantCustomName: string;
  merchantNo: string;
  merchantShortName: string;
  spellCode: string;
  saleId: number;
  saleName: string;
  remark: string;
  source: number;
  sourceDesc: string;
  distributorLevel: number;
  totalAdvancePaymentAmount: number;
  merchantCustomerType: number;
  settlementRule: number;
  settlementRuleVal: number;
  creditEnable: boolean;
  controlCredit: boolean;
  totalCreditLimit: number;
  billSynergy: boolean;
  allowGetAccountInfo: boolean;
}

interface StockRulesSyncTag {
  id: number;
  tagName: string;
  enable: boolean;
  delete: boolean;
  tagType: number;
  tenantId: number;
  createUserId: number;
  createUserName: string;
  modifiedUserId: number;
  modifiedUserName: string;
  gmtCreate: string;
  gmtModified: string;
}

interface StockRulesSyncShop {
  id: number;
  enable: boolean;
  delete: boolean;
  gmtCreate: string;
  gmtModified: string;
  tenantId: number;
  tenantName: string;
  shopName: string;
  shortName: string;
  shopType: number;
  warehouseId: number;
  expressId: number;
  settleAccountId: number;
  merchantId: number;
  platformType: number;
  platformChannel: number;
  platformLogoUrl: string;
  appKey: string;
  appSecret: string;
  accessToken: string;
  refreshToken: string;
  extShopId: string;
  extShopName: string;
  extStatus: number;
  extScope: string;
  authEffectTime: string;
  authExpireTime: string;
  itemDownloadStatus: number;
  orderDownloadStatus: number;
  autoDeliver: number;
  autoDeliverConfig: string;
  afterSaleOrderDownloadStatus: number;
  createUserId: number;
  createUserName: string;
  modifiedUserId: number;
  modifiedUserName: string;
  lastSyncItemTime: string;
  lastOrderSyncTime: string;
  lastSyncAfterSaleTime: string;
  remark: string;
  deliverAddress: string;
  platformDistributionItemSyncTime: string;
}

interface StockRulesSyncWarehouse {
  id: number;
  preset: boolean;
  warehouseName: string;
  warehouseNo: string;
  warehouseShortName: string;
  spellCode: string;
  remark: string;
  gmtCreate: string;
  gmtModified: string;
  enable: boolean;
  delete: boolean;
  createUserId: number;
  createUserName: string;
  modifiedUserId: number;
  modifiedUserName: string;
  tenantId: number;
  cloudWarehouseDockingId: number;
  ownerWarehouseDockingId: number;
}

interface StockRulesSyncCategory {
  id: number;
  goodsTypeId: number;
  categoryName: string;
  sort: number;
  parentId: number;
  createUserId: number;
  createUserName: string;
  modifiedUserId: number;
  modifiedUserName: string;
  enable: boolean;
  delete: boolean;
  gmtCreate: string;
  gmtModified: string;
  tenantId: number;
  level: number;
}

/****
 * 日志列表
 *
 */

export type StockSyncLogPageDTO = {
  id?: number;
  delete?: boolean;
  gmtCreate?: string;
  gmtModified?: string;
  createUserId?: number;
  createUserName?: string;
  modifiedUserId?: number;
  modifiedUserName?: string;
  tenantId?: number;
  shopId?: number;
  sellerId?: number;
  shopName?: string;
  platformSkuNo?: string;
  platformSkuName?: string;
  platformSkuId?: string;
  platformItemId?: string;
  platformItemNo?: string;
  title?: string;
  sellerCids?: string;
  picUrl?: string;
  barcode?: string;
  props?: string;
  propertiesName?: string;
  syncType?: number;
  stockSyncNum?: number;
  syncWay?: number;
  syncResult?: number;
  failReason?: string;
  goodsSpuNo?: string;
  goodsSkuNo?: string;
  goodsSkuName?: string;
};
