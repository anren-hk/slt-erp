import type { DistributionTypeEnum, GoodsCombineType } from '@slt/utils';

export type BasicItemDownloadParams = {
  shopId: string;
  /** 是否生成本地商品 1是 0否 默认否 */
  generateLocalItem: number;
  downTimeStart?: string;
  downTimeEnd?: string;
  /** 1出售中；2仓库中待上架的；3仓库中已售完；4 链接和id下载传递 */
  downItemType?: number;
  platformItemIdList?: string[];
  downloadUrl?: string[];
  downLoadTimeType?: any;
  gift?: boolean;
};

export interface BasicItemMatchingDTO {
  platformSkuId: string;
  shopId: string;
  platformItemImage?: string;
  siteShopName?: string;
  platformLogoUrl?: string;
  platformItemId?: string;
  platformItemNo?: string;
  platformItemName?: string;
  platformSkuNo?: string;
  platformSkuName?: string;
  platformState?: number;
  matchingType?: number;
  matchingStatus?: number;
  goodsSkuImage?: string;
  goodsItemNo?: string;
  goodsItemName?: string;
  goodsSkuNo?: string;
  goodsSkuName?: string;
  itemType?: GoodsCombineType;
  distributionType?: DistributionTypeEnum;
  deleteFlag?: number;
  multiSkuMatched?: number;
  updatePlatformSkuNo?: string;
  platformType?: number;
  tagList?: { tagName: string; tagId: string }[];
}

export type PlatformItemVO = {
  /**
   * 创建时间
   */
  createTime?: string;
  goodsId?: number;
  id?: number;
  platformDistributionId?: number;
  platformDistributionName?: string;
  /**
   * 平台商品ID
   */
  platformItemId?: string;
  /**
   * 平台商品图片
   */
  platformItemImage?: string;
  /**
   * 平台商品名称
   */
  platformItemName?: string;
  /**
   * 平台商品编号
   */
  platformItemNo?: string;
  /**
   * 平台商品状态
   */
  platformState?: number;
  sync?: number;
};

/***店铺商品生成本地商品设置维度 */
export enum ShopGoodsLocalGoodsSettingDimensionEnum {
  /**
   * 店铺商品生成本地商品设置维度
   */
  店铺商品 = 1,
  /**
   * 本地商品设置维度
   */
  店铺规格 = 2,
}

//轮询店铺商品返回值
export interface StoreShopGoodsDownloadVo {
  total: number;
  currentPercent: number;
  message: string;
  tenantId: string;
  processKey: string;
  shopName: string;
  platformLogoUrl: string;
  downLoadTimeType: number;
  downTimeStart?: string;
  downTimeEnd?: string;
  downItemType: number;
  generateLocalItem: number;
  generalSpuNum: number;
  downItemFailNum?: number;
  downItemFailList: StoreShopGoodsDownloadItemFailList[];
  generalSpuFailList: StoreShopGoodsDownloadGeneralFailItem[];
  idListNum: number;
  downItemSuccessNum: number;
  /** 下载并生成本地商品成功数量 */
  generalSpuSuccessNum: number;
  /** 下载并生成本地商品失败数量 */
  generalSpuFailNum: number;
}

export interface StoreShopGoodsDownloadItemFailList {
  platformItemId: string;
  failReason: string;
  platformItemUrl: string;
}

export interface StoreShopGoodsDownloadGeneralFailItem {
  failReason?: string;
  platformItemId?: string;
  /**
   * 标题/名称
   */
  platformItemName?: string;
  /**
   * 平台商品编码
   */
  platformItemNo?: string;
  /**
   * 平台skuId
   */
  platformSkuId?: string;
  /**
   * 平台sku名称
   */
  platformSkuName?: string;
  /**
   * 平台商品sku编码
   */
  platformSkuNo?: string;
  [property: string]: any;
}

export interface OperationInfoItem {
  /** 店铺ID */
  shopId: string;
  /** 店铺名称 */
  shopName: string;
  /** 平台类型 */
  platformType: number;
  /** 平台Logo URL */
  platformLogoUrl: string;
  /** 平台商品ID */
  platformItemId: string;
  /** 平台商品编号 */
  platformItemNo: string;
  /** 标题 */
  title: string;
  /** 平台SKU ID */
  platformSkuId: string;
  /** 平台SKU名称 */
  platformSkuName: string;
  /** 基础平台SKU编号 */
  basePlatformSkuNo: string;
  /** 更新平台SKU编号 */
  updatePlatformSkuNo: string;
  /** 是否成功 */
  success: boolean;
  /** 失败原因 */
  failReason?: string;
}

/**
 * 店铺商品进度
 */
export interface ShopItemOperationRecord {
  /** 店铺ID */
  shopId: string;
  /** 操作时间 */
  optTime: string;
  /** 操作类型 */
  optType: number;
  /** 平台类型 */
  platformType: number;
  /** 店铺名称 */
  shopName: string;
  /** 操作状态 */
  optStatus: number;
  /** 总数量 */
  totalNum: number;
  /** 成功数量 */
  successNum: number;
  /** 失败数量 */
  failNum: number;
  /** 操作用户ID */
  optUserId: string;
  /** 操作用户名 */
  optUserName: string;
  /** 信息列表 */
  infoList: OperationInfoItem[];
  /** 任务键 */
  taskKey: string;
  /** Redis键前缀 */
  redisKeyPrefix: string;
  /** 操作记录ID */
  operationRecordId: string;
  /** 租户ID */
  tenantId: string;
}
