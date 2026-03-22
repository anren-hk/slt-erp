import type { CooperativeStatusEnum } from '@slt/utils';
import type { BasicTagVO } from '../basic/tag.interface';
import type {
  CommonTableResultVO,
  NumericBool,
  PlatformVO,
} from '../common.types';
import type { MarketGoodsSortType } from './marketGoods.interface';

export type CategoryItem = {
  key: string;
  parentId: string;
  sort: number;
  title: string;
  children: CategoryItem[];
};

export type MallListItem = {
  distributionMallId?: string;
  /** 供应商名称 */
  tenantName?: string;
  /** 上架商品数 */
  onlineGoodsSpuCount?: number;
  /** 合作分销商数 */
  cooperateDistributorCount?: number;
  /**支持售后 */
  afterSaleSupport: boolean;
  tagList?: BasicTagVO[];
};

export enum CoverFareStatus {
  '不包邮' = 0,
  '包邮' = 1,
  '部分包邮' = 2,
}

export enum FavoriteStatus {
  /** 未收藏 */
  UnFavorite = 0,
  /** 已收藏 */
  Favorite = 1,
}

export type MarketGoodsSpuCardVO = {
  /** 选品市场的商品id */
  marketGoodsSpuId: string;
  /** 商品名称 */
  platformDistributionSpuName?: string;
  /** 主图首图 */
  mainFirstImg?: string;
  /** 定价 */
  pricingPrice?: string;
  /** 最低分销价 */
  minDistributionPrice?: string;
  /** 最高分销价 */
  maxDistributionPrice?: string;
  /** 商品标签 */
  tagList?: BasicTagVO[];
  /** 资料完善平台 */
  platformDataCompleteList?: PlatformVO[];
  /** 禁售平台 */
  platformProhibitList?: PlatformVO[];
  /** 是否包邮 */
  coverFareStatus: CoverFareStatus;
  /** 首重运费 */
  firstFare?: string;
  /** 是否收藏 */
  favorite?: FavoriteStatus;
  /** 选品状态 */
  candidateStatus?: CandidateStatus;
  tenantFirstTag?: {
    id: number;
    tagName: string;
  };
  /** 租户id，应该是供应商id */
  tenantId?: string;
  /** 商家名称 */
  companyName?: string;
  /** 是否控价 1控价 0不控价 */
  priceControlStatus?: number;
  /** 平台资料id */
  fareTemplateId?: string;
  /** 分销商品id */
  platformDistributionSpuId: string;
  inviteUserId?: string;
  inviteTenantId?: string;
  channelDetailId?: string;
  /** 商品类型 1:普通商品 2:组合商品 */
  type: 1 | 2;
  /**
   * @deprecated bePriceControlled字段代替
   * 是否展示控价
   */
  displayDistributionControlPrice?: number;
  /** 是否被控价 */
  bePriceControlled?: number;
  /** 商品的id */
  goodsSpuId: string;
  /** 库存 */
  stock?: number;
};

export type ContentZone = {
  id: number;
  name?: string;
  /** 专区对象类型 1:供应商 2:平台商品 */
  targetType?: 1 | 2;
};

export type BmsHomepageContentZoneDTO = {
  contentZone: ContentZone;
  mallList: MallListItem[];
  goodsList: MarketGoodsSpuCardVO[];
};

export enum BannerType {
  /** 大屏轮播图banner */
  CarouselBanner = 1,
  /** 活动banner */
  ActivityBanner = 2,
}

export type BmsHomepageBannersParams = {
  type: BannerType;
};

/**
 * BannerVO
 */
export interface BannerVO {
  /**
   * banner类型 1: 图片
   */
  bannerType?: number;
  /**
   * 创建人用户id
   */
  createUserId?: number;
  /**
   * 创建人用户名
   */
  createUserName?: string;
  /**
   * 是否删除
   */
  delete?: boolean;
  /**
   * 展示客户端 1:PC 2:微信小程序 3:PC+小程序
   */
  display?: number;
  /**
   * 生效状态  包含待生效 生效中 已失效
   */
  effectiveStatus?: string;
  /**
   * 状态 1-启用 0-禁用
   */
  enable?: boolean;
  /**
   * 结束时间
   */
  endTime?: string;
  /**
   * 创建时间
   */
  gmtCreate?: string;
  /**
   * 修改时间
   */
  gmtModified?: string;
  /**
   * 跳转内容
   */
  hookContent?: string;
  /**
   * 跳转类型 1:无 2:系统页面 3:平台专区 4:平台活动 5:商品详情 6:分销商城 7:商品分类 8:平台公告 9:自定义
   */
  hookType?: number;
  id?: number;
  /**
   * 最后修改人用户id
   */
  modifiedUserId?: number;
  /**
   * 最后修改人用户名
   */
  modifiedUserName?: string;
  /**
   * banner名称
   */
  name?: string;
  /**
   * PC端图片
   */
  pcImg?: string;
  /**
   * 是否默认 0-否 1-是
   */
  preset?: boolean;
  /**
   * 备注
   */
  remark?: string;
  /**
   * 排序值
   */
  sortOrder?: number;
  /**
   * 开始时间
   */
  startTime?: string;
  /**
   * 租户id
   */
  tenantId?: number;
  /**
   * 类型 1:广告banner 2:活动banner
   */
  type?: string;
  /**
   * 微信小程序图片
   */
  wxMicroAppImg?: string;
}

/** 选品状态枚举 */
export enum CandidateStatus {
  /** 未选 0或者字段未返回 */
  Unselected = 0,
  /** 已选 */
  Selected = 1,
  /** 待选品库中 */
  Candidate = 2,
}

export type BmsHomepageMarketGoodsRecommendParams = {
  page?: number;
  pageSize?: number;
  /** 搜索来源 */
  searchBy?: number;
  /** 排序方式 */
  sortType?: MarketGoodsSortType;
  /** 搜索框查询条件 */
  searchKey?: string;
  /** 商品类目 */
  categoryIdList?: number[];
  /** 标签id */
  tagIdList?: number[];
  /** 售卖平台类型 */
  platformSaleType?: string;
  /** 禁售平台类型 */
  platformProhibitType?: string;
  /** 资料完善平台类型 */
  platformDataComplete?: string;
  /** 支持密文平台类型 */
  platformSupportEncrypt?: string;
  /** 分销控价 */
  priceControlStatus?: NumericBool;
  /** 商品名称 */
  platformDistributionSpuName?: string;
  /** 商品编码 */
  platformDistributionSpuNo?: string;
  /** 商品编码(批量) */
  platformDistributionSpuNoList?: string[];
  /** 商品编码批量判断 */
  platformDistributionSpuNoListVagueType?: number;
  /** ISBN */
  isbn?: string;
  /** isbn(批量) */
  isbnList?: string[];
  /** 批量模糊判断 */
  isbnListVagueType?: number;
  /** 作者 */
  author?: string;
  /** 出版社 */
  publisherId?: string;
  /** 定价范围查询-start */
  startPricingPrice?: string;
  /** 定价范围查询-end */
  endPricingPrice?: string;
  /** 折扣范围查询-start */
  startDiscount?: string;
  /** 折扣范围查询-end */
  endDiscount?: string;
  /** 差价范围查询-start */
  startPriceDifference?: string;
  /** 差价范围查询-end */
  endPriceDifference?: string;
  /** 分销价范围查询-start */
  startDistributionPrice?: string;
  /** 分销价范围查询-end */
  endDistributionPrice?: string;
  /** 供应商 */
  tenantId?: number;
  /** 合作状态 */
  cooperateStatus?: CooperativeStatusEnum;
  /** 选品状态 */
  candidateStatus?: CandidateStatus;
};

export type BmsHomepageMarketGoodsRecommendDTO =
  CommonTableResultVO<MarketGoodsSpuCardVO>;

export type BmsMarketGoodsCandidatePoolListParams = {
  /**
   * 合作状态
   */
  cooperateStatus?: number;
  /**
   * 是否包邮
   */
  coverFareStatus?: number;
  /**
   * 资料完善平台类型
   */
  platformDataCompleteList?: number[];
  /**
   * 禁售平台类型
   */
  platformProhibitList?: number[];
  /**
   * 搜索框查询条件
   */
  searchKey?: string;
  /**
   * 供应商租户id
   */
  supplierTenantId?: number;
  /**
   * 当前登录租户id
   */
  tenantId?: number;
  /**
   * 登录人
   */
  userId?: number;
};

export type BmsMarketGoodsCandidatePoolListDTO = {
  cooperateStatus?: CooperativeStatusEnum;
  supplierTenantId: string;
  tenantName?: string;
  distributionMallId: string;
  marketGoodsSpuCardList?: MarketGoodsSpuCardVO[];
  gmtCreate?: string;
};

export type TenantFirstTagVO = {
  id?: number;
  tagName?: string;
  enable?: boolean;
  delete?: boolean;
  tagType?: number;
  tenantId?: number;
  createUserId?: number;
  createUserName?: string;
  modifiedUserId?: number;
  modifiedUserName?: string;
  gmtCreate?: string;
  gmtModified?: string;
};

export enum SupplierListType {
  /** 收藏商品的供应商列表 */
  CollectionGoods = 1,
  /** 收藏供应商的供应商列表 */
  CollectionSuppliers = 2,
  /** 合作的供应商列表 */
  CooperationSuppliers = 3,
  /** 全部供应商列表 */
  AllSuppliers = 4,
  /** 待选品库的供应商列表 */
  CandidateSuppliers = 5,
  /** 类型为印刷厂的供应商 */
  PrintSuppliers = 6,
}
export type BmsMarketCommonSupplierListDto = {
  supplierName?: string;
  supplierListType: number;
  tenantId?: number;
  userId?: number;
};

export type BmsMarketGoodsCandidatePoolCheckListVO = {
  marketGoodsSpuId: string;
  platformDistributionSpuName: string;
  failReason: string;
  mainFirstImg?: string;
};

export type BmsMarketGoodsCandidatePoolCheckDTO = {
  /**
   * 合作状态  1-未合作 2-待授权 4-已合作
   */
  cooperationStatus?: CooperativeStatusEnum;
  /**
   * 不合法的数量
   */
  illegalCount?: number;
  /**
   * 合法的数量
   */
  legalCount?: number;
  successList: Array<BmsMarketGoodsCandidatePoolCheckListVO>;
  failList: Array<BmsMarketGoodsCandidatePoolCheckListVO>;
  /**
   * 1 : 批量加分销按钮   2 : 商品卡片加分销
   */
  source?: number;
  /**
   * 总数量
   */
  total?: number;
};

export type BmsMarketGoodsCandidatePoolCardAddDistributionDTO = {
  marketGoodsSpuIdList?: string[];
  cooperationStatus?: number;
  total?: number;
  legalCount?: number;
  source?: number;
};
