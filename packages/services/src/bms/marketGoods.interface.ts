import type { CooperativeStatusEnum } from '@slt/utils';
import type { FareTemplateDetailDTO } from '../basic/fare.interface';
import type { BasicTagVO } from '../basic/tag.interface';
import type {
  CommonTableRequestParams,
  NumericBool,
  PlatformVO,
} from '../common.types';
import type {
  BmsHomepageMarketGoodsRecommendDTO,
  CandidateStatus,
  CoverFareStatus,
  FavoriteStatus,
} from './marketHome.interface';

/**
 * MarketGoodsDetailVO
 */
export interface MarketGoodsDetailVO {
  /**
   * 分销价
   */
  distributionPrice?: MarketGoodsDistributionPriceVO;
  /**
   * 运费数据
   */
  fareDetail?: {
    coverFareStatus: CoverFareStatus;
    fareDetail: FareTemplateDetailDTO;
    fareTemplateId: string;
    firstFare: string;
  };
  /**
   * 市场商品规格列表
   */
  skuList?: MarketGoodsSkuVO[];
  /**
   * 市场商品
   */
  spu?: MarketGoodsSpuVO;
  /**
   * 市场商品基础信息
   */
  spuInfo?: MarketGoodsSpuInfoVO;
}

/**
 * 分销价
 *
 * MarketGoodsDistributionPriceVO
 */
export interface MarketGoodsDistributionPriceVO {
  /**
   * 分销价详情
   * key: platform
   */
  distributionPriceDetail?: Record<string, string>;
  /**
   * 最小分销价
   */
  minDistributionPrice?: string;
  /**
   * 定价
   */
  pricingPrice?: string;
}

/**
 * 市场商品详细信息VO
 *
 * MarketGoodsSkuVO
 */
export interface MarketGoodsSkuVO {
  /**
   * 基础分销价
   */
  basicDistributionPrice?: string;
  /**
   * 实际分销价
   */
  distributionPrice?: string;
  /**
   * 规格图片
   */
  goodsSkuImg?: string;
  /**
   * 通用铺货资料规格id
   */
  platformDistributionSkuId: string;
  /**
   * 通用铺货资规格名称
   */
  platformDistributionSkuName?: string;
  /**
   * 通用铺货资料规格编码
   */
  platformDistributionSkuNo?: string;
  /**
   * 库存
   */
  stock?: number;
}

/**
 * 市场商品
 *
 * MarketGoodsSpuVO
 */
export interface MarketGoodsSpuVO {
  /**
   * 作者
   */
  author?: string;
  /**
   * 图书名称
   */
  bookName?: string;
  /**
   * 官方类目名称
   */
  categoryName?: string;
  /**
   * 选品状态
   */
  candidateStatus?: CandidateStatus;
  /**
   * 版权图
   */
  copyrightImgArr?: string;
  /**
   * 是否包邮
   */
  coverFareStatus?: number;
  /**
   * 商品详情图
   */
  detailImgArr?: string;
  /**
   * 供应商分销商城id
   */
  distributionMallId?: string;
  /**
   * 运费模版id
   */
  fareTemplateId?: string;
  /**
   * 是否收藏
   */
  favorite?: FavoriteStatus;
  /**
   * 首重运费
   */
  firstFare?: number;
  /**
   * 商品id
   */
  goodsSpuId: string;
  /**
   * 商品类型id
   */
  goodsSpuTypeId?: string;
  /**
   * 商品类型名称
   */
  goodsSpuTypeName?: string;
  /**
   * id
   */
  id: string;
  /**
   * ISBN
   */
  isbn?: string;
  /**
   * 商品主图-首图
   */
  mainFirstImg?: string;
  /**
   * 商品主图
   */
  mainImgArr?: string;
  /**
   * 上/下架时间
   */
  onlineTime?: string;
  /**
   * 资料完善平台
   */
  platformDataCompleteList?: PlatformVO[];
  /**
   * 通用铺货资料id
   */
  platformDistributionSpuId?: string;
  /**
   * 通用铺货资名称
   */
  platformDistributionSpuName?: string;
  /**
   * 通用铺货商品编码
   */
  platformDistributionSpuNo?: string;
  /**
   * 禁售平台
   */
  platformProhibitList?: PlatformVO[];
  /**
   * 支持密文平台
   */
  platformSupportEncryptList?: PlatformVO[];
  /**
   * 定价
   */
  pricingPrice?: number;
  /** 是否控价 1控 0不控 */
  priceControlStatus?: number;
  /**
   * 出版时间
   */
  publicationTime?: string;
  /**
   * 出版社名称
   */
  publisherName?: string;
  /** 租户id */
  tenantId?: string;
  /** 供应商名称 */
  companyName?: string;
  /** 商品标签 */
  tagList?: BasicTagVO[];
  /** 是否被控价 1-控价 0-未控价 */
  bePriceControlled?: number;
  /** 商品类型 1:普通商品 2:组合商品 */
  type?: number;
}

/**
 * 市场商品基础信息
 *
 * MarketGoodsSpuInfoVO
 */
export interface MarketGoodsSpuInfoVO {
  /**
   * 作者介绍
   */
  authorIntroduction?: string;
  /**
   * 获奖信息
   */
  awardInformation?: string;
  /**
   * 装帧id
   */
  bindingId?: number;
  /**
   * 装帧名称
   */
  bindingName?: string;
  /**
   * 目录
   */
  catalogue?: string;
  /**
   * 中图分类号
   */
  chinaClassificationNumber?: string;
  /**
   * CIP 图书在版编目
   */
  cip?: string;
  /**
   * 内容介绍
   */
  contentIntroduction?: string;
  /**
   * 版次
   */
  edition?: number;
  /**
   * 编辑推荐
   */
  editorRecommendation?: string;
  /**
   * 开本id
   */
  formatId?: number;
  /**
   * 开本名称
   */
  formatName?: string;
  /**
   * 印次
   */
  impression?: number;
  /**
   * 是否分册
   */
  isVolume?: number;
  /**
   * 语种id
   */
  languageId?: number;
  /**
   * 语种名称
   */
  languageName?: string;
  /**
   * 媒体评论
   */
  mediaComment?: string;
  /**
   * 页数
   */
  pageCount?: number;
  /**
   * 用纸规格-长
   */
  paperSpecificationLength?: number;
  /**
   * 用纸规格-宽
   */
  paperSpecificationWidth?: number;
  /**
   * 用纸类型id
   */
  paperTypeId?: number;
  /**
   * 用纸类型名称
   */
  paperTypeName?: string;
  /**
   * 价格说明
   */
  priceDescription?: string;
  /**
   * 印张
   */
  printCount?: number;
  /**
   * 印刷单位
   */
  printingCompany?: string;
  /**
   * 印刷时间
   */
  printTime?: string;
  /**
   * 成品尺寸-长
   */
  productLength?: number;
  /**
   * 成品尺寸-宽
   */
  productWidth?: number;
  /**
   * 发行单位
   */
  publishingCompany?: string;
  /**
   * 副书名
   */
  subtitle?: string;
  /**
   * 重量
   */
  weight?: number;
  /**
   * 字数(千字)
   */
  wordCount?: number;
}

export type BmsMarketGoodsSpuDistributionMallSearchParams =
  CommonTableRequestParams & {
    searchBy: MarketGoodsSearchBy;
    sortType: MarketGoodsSortType;
    distributionMallId: string;
    excludeIdList?: string[];
    browseSelfMall?: boolean;
  };

export type BmsMarketGoodsSpuDistributionMallSearchDTO =
  BmsHomepageMarketGoodsRecommendDTO;

export type BmsMarketGoodsCandidatePoolCardAddDistributionParams = {
  marketGoodsSpuIds: string;
  addWay: CandidatePoolAddWay;
};

export type BmsMarketGoodsCandidatePoolCheckParams = {
  marketGoodsSpuIds: string;
  addWay: CandidatePoolAddWay;
};

export enum CandidatePoolAddWay {
  '我的收藏商品' = 1,
  '分销商城' = 2,
  '待选品库' = 3,
}

/** 选品市场商品排序枚举 */
export enum MarketGoodsSortType {
  /** 最新上架 */
  LatestRelease = 0,
  /** 为你推荐-查询排序 */
  MarketRecommend = 1,
  /** 搜索结果页-综合排序 */
  MarketSearchDefault = 2,
  /** 分销商城-综合排序 */
  DistributionMallSort = 3,
  /** 内容专区排序 */
  ContentZoneSort = 4,
  /** 定价降序 */
  PricingPriceDesc = 5,
  /** 定价升序 */
  PricingPriceAsc = 6,
  /** 平台管理上架商品排序 */
  BossOnline = 7,
  /** 平台管理下架商品排序 */
  BossOffline = 8,
  /** 平台管理待审核商品排序 */
  BossToBeReviewed = 9,
}

export enum MarketGoodsSearchBy {
  '首页推荐查询' = 1,
  '搜索框查询' = 2,
  '内容专区查询' = 3,
  '分销商城商品查询' = 4,
  '管理后台查询' = 5,
}

export type BmsMarketGoodsSpuBossSearchParams = CommonTableRequestParams & {
  searchBy: MarketGoodsSearchBy;
  categoryIdList?: Array<string>;
  tagIdList?: Array<string>;
  platformDistributionSpuName?: string;
  bookName?: string;
  isbnList?: string[];
  publisherId: number;
  supplierTenantId?: number;
  onlineStatus?: NumericBool;
  marketPin?: number;
  sortType: MarketGoodsSortType;
};

/**
 * 市场商品卡片VO
 *
 * MarketGoodsSpuBossVO
 */
export interface MarketGoodsSpuBossVO {
  /**
   * 作者
   */
  author?: string;
  /**
   * 图书名称
   */
  bookName?: string;
  /**
   * 官方类目id
   */
  categoryId?: number;
  /**
   * 官方类目名称
   */
  categoryName?: string;
  /**
   * 分销价
   */
  distributionPrice?: number;
  /**
   * 商品类型id
   */
  goodsSpuTypeId?: number;
  /**
   * 商品类型名称
   */
  goodsSpuTypeName?: string;
  id: string;
  /**
   * 国际标准书号
   */
  isbn?: string;
  /**
   * 主图首图
   */
  mainFirstImg?: string;
  /**
   * 市场商品id
   */
  marketGoodsSpuId?: number;
  /**
   * 上架状态 1:上架 2:下架
   */
  onlineStatus?: number;
  /**
   * 上架时间
   */
  onlineTime?: string;
  /**
   * 上架人用户id
   */
  onlineUserId?: number;
  /**
   * 上架人用户名
   */
  onlineUserName?: string;
  /**
   * 通用平台铺货资料id
   */
  platformDistributionSpuId?: number;
  /**
   * 商品名称
   */
  platformDistributionSpuName?: string;
  /**
   * 通用铺货商品编码
   */
  platformDistributionSpuNo?: string;
  /**
   * 定价
   */
  pricingPrice?: number;
  /**
   * 出版时间
   */
  publicationTime?: string;
  /**
   * 出版社id
   */
  publisherId?: number;
  /**
   * 出版社名称
   */
  publisherName?: string;
  /**
   * 标签列表
   */
  tagList?: BasicTagVO[];
  /**
   * 所属租户名称
   */
  tenantName?: string;
}

/**
 * GoodsStickVO
 */
export interface GoodsStickVO {
  id?: string;
  /**
   * 主图 首图
   */
  mainFirstImg?: string;
  /**
   * 上架时间
   */
  onlineTime?: string;
  /**
   * 资料名称
   */
  platformDistributionSpuName?: string;
  /**
   * 商品编码
   */
  platformDistributionSpuNo?: string;
  /**
   * 市场商品id
   */
  platformDistributionSpuId?: string;
  distributionType?: string;
}

export type BmsMarketGoodsSpuContentZoneSearchParams =
  CommonTableRequestParams & {
    searchBy?: MarketGoodsSearchBy;
    sortType?: MarketGoodsSortType;
    quickEmptyReturn?: boolean;
    searchKey?: string;
    categoryIdList?: string[];
    tagIdList?: string[];
    platformSaleType?: string;
    platformProhibitType?: string;
    platformDataComplete?: string;
    platformSupportEncrypt?: string;
    /** 分销控价 */
    priceControlStatus?: NumericBool;
    favorite?: NumericBool;
    selected?: NumericBool;
    coverFareStatus?: CoverFareStatus;
    hasDetailImg?: NumericBool;
    platformDistributionSpuName?: string;
    platformDistributionSpuNo?: string;
    isbn?: string;
    bookName?: string;
    author?: string;
    publisherId?: string;
    contentZoneId: string;
    auditStatus?: number;
    startPricingPrice?: number;
    endPricingPrice?: number;
    includeIdList?: string[];
    exceptionStatusList?: string[];
    tenantIdList?: string[];
    browseSelfMall?: boolean;
    isDistribution?: NumericBool;
    cooperateStatus?: CooperativeStatusEnum;
  };

export type BmsMarketGoodsSpuContentZoneSearchVO = {
  marketGoodsSpuId: string;
  platformDistributionSpuName?: string;
  platformDistributionSpuId?: string;
  mainFirstImg?: string;
  pricingPrice?: string;
  minDistributionPrice?: string;
  maxDistributionPrice?: string;
  tagList?: BasicTagVO[];
  platformDataCompleteList?: PlatformVO[];
  platformProhibitList?: PlatformVO[];
  coverFareStatus: CoverFareStatus;
  fareTemplateId?: string;
  firstFare?: number;
  priceControlStatus?: NumericBool;
  favorite?: NumericBool;
  candidateStatus?: CandidateStatus;
};
