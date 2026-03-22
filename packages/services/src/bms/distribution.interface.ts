import type { CommonRecord } from '@slt/base-utils';
import type { CooperativeStatusEnum } from '@slt/utils';
import type { DistributionPriceExtension } from '../basic/distribution.interface';
import type { BasicTagVO } from '../basic/tag.interface';
import type { CustomerTagVO } from '../boss/customer/manage.interface';
import type {
  CommonTableRequestParams,
  NumericBool,
  PlatformVO,
} from '../common.types';
import type {
  FavoriteStatus,
  MarketGoodsSpuCardVO,
} from './marketHome.interface';

export type BmsDistributionMallGetParams = {
  admin?: boolean;
  id: string;
  mobile?: string;
  requestTime?: number;
  showName?: string;
  tenantId?: number;
  tenantName?: string;
  tenantType?: number;
  test?: boolean;
  userId?: number;
  source?: string | null;
  inviteUserId?: string | number;
  inviteTenantId?: string | number;
  promotionContent?: string | number | undefined | null;
};

export interface PlatformSupportEncryptList {
  code?: string;
  name?: string;
  logo?: string;
}

/**
 * DistributionMallVO
 */
export interface DistributionMallVO {
  /**
   * 售后责任说明
   */
  afterSaleLiabilityExplanation?: string;
  /**
   * 售后退货地址详情
   */
  afterSaleReceiverAddressDetail?: string;
  /**
   * 售后退货地址idList
   */
  afterSaleReceiverAddressIdList?: string[];
  /**
   * 售后收货人手机号
   */
  afterSaleReceiverMobile?: string;
  /**
   * 售后收货人姓名
   */
  afterSaleReceiverName?: string;
  /**
   * 支持售后服务
   */
  afterSaleSupport?: number;
  /**
   * 公司图片
   */
  companyLogo?: string;
  /**
   * 公司名称
   */
  companyName?: string;
  /**
   * 联系人信息
   */
  contactPersonInfo?: string;
  /**
   * 联系人二维码
   */
  contactQrCode?: string;
  /**
   * 查看权限 1:仅合作商家可见 2:全部商家可见
   */
  contactViewType?: number;
  /**
   * 合作客户数
   */
  cooperateDistributorCount?: number;
  /**
   * 创建人用户id
   */
  createUserId?: number;
  /**
   * 创建人用户名
   */
  createUserName?: string;
  /**
   * 默认运费收入模版id
   */
  defaultFareTemplateId?: string;
  /**
   * 是否删除
   */
  delete?: boolean;
  /**
   * 发货详细地址
   */
  deliveryAreaDetail?: string;
  /**
   * 4级发货地址级联List
   */
  deliveryStreetAddressIdList?: number[];
  /** 末级发货地址 */
  deliveryStreetAddressId?: string;
  /**
   * 承诺发货时间 HOUR
   */
  deliveryTime?: number;
  /**
   * 分销商品运费收入模版 1:自有运费收入模版 2:供应商运费模版
   */
  distributionGoodsFareTemplateType?: number;
  /**
   * 状态 1-启用 0-禁用
   */
  enable?: boolean;
  /**
   * 创建时间
   */
  gmtCreate?: string;
  /**
   * 修改时间
   */
  gmtModified?: string;
  /**
   * 主营类目列表
   */
  mainBusinessCategoryList?: GoodsCategoryDTO[];
  /**
   * id
   */
  id?: string;
  /**
   * 商家简介
   */
  merchantDescription?: string;
  /**
   * 最后修改人用户id
   */
  modifiedUserId?: number;
  /**
   * 最后修改人用户名
   */
  modifiedUserName?: string;
  /**
   * 公告
   */
  notice?: string;
  /**
   * 上架商品数
   */
  onlineGoodsSpuCount?: number;
  /**
   * 截单说明
   */
  orderCutoffExplanation?: string;
  /**
   * 截单时间
   */
  orderCutoffTime?: string;
  /**
   * 支持密文平台
   */
  platformSupportEncryptArr?: string;
  platformSupportEncryptList?: PlatformSupportEncryptList[];
  /**
   * 合作前须知
   */
  precautionsBeforeCooperation?: string;
  /**
   * 支持在线支付
   */
  supportOnlinePay?: number;
  /**
   * 商家标签回显
   */
  tagList?: BasicTagVO[];
  /**
   * 租户id
   */
  tenantId?: string;
  /** 推荐商品list */
  goodsList?: CommonRecord[];
  /** 是否收藏 */
  favorite?: FavoriteStatus;
  /** 合作状态 */
  cooperateStatus?: CooperativeStatusEnum;
  /** 发货地 */
  deliveryAddress?: string;
  /** 联系人列表 */
  contactPersonInfoList?: {
    name: string;
    contact: string;
  }[];
  /** 退货完整地址 */
  afterSaleReceiverFullAddress?: string;
}

export type DistributionMallContactPersonInfo = {
  name: string;
  contact: string;
};

/**
 * cn.yt.slt.boss.domain.GoodsCategoryDTO
 *
 * GoodsCategoryDTO
 */
export interface GoodsCategoryDTO {
  categoryName?: string;
  createUserId?: number;
  createUserName?: string;
  gmtCreate?: string;
  gmtModified?: string;
  goodsTypeId?: number;
  id?: number;
  isDelete?: boolean;
  isEnable?: boolean;
  modifiedUserId?: number;
  modifiedUserName?: string;
  parentId?: number;
  sort?: number;
}

/**
 * DistributionMallRequest
 */
export type BmsDistributionMallUpdateParams = CommonRecord & {
  /**
   * 售后责任说明
   */
  afterSaleLiabilityExplanation?: string;
  /**
   * 售后退货地址详情
   */
  afterSaleReceiverAddressDetail?: string;
  /**
   * 售后退货地址id
   */
  afterSaleReceiverAddressId?: string;
  /**
   * 售后收货人手机号
   */
  afterSaleReceiverMobile?: string;
  /**
   * 售后收货人姓名
   */
  afterSaleReceiverName?: string;
  /**
   * 是否支持售后服务
   * 1:支持 0:不支持
   */
  afterSaleSupport?: number;
  /**
   * 公司图片
   */
  companyLogo?: string;
  /**
   * 公司名称
   */
  companyName?: string;
  /**
   * 联系人信息
   */
  contactPersonInfo?: string;
  /**
   * 联系人二维码
   */
  contactQrCode?: string;
  /**
   * 查看权限 1:仅合作商家可见 2:全部商家可见
   */
  contactViewType?: number;
  /**
   * 合作客户数
   */
  cooperateDistributorCount?: number;
  /**
   * 创建人用户id
   */
  createUserId?: number;
  /**
   * 创建人用户名
   */
  createUserName?: string;
  /**
   * 默认运费收入模版id
   */
  defaultFareTemplateId?: string;
  /**
   * 是否删除
   */
  delete?: boolean;
  /**
   * 发货详细地址
   */
  deliveryAreaDetail?: string;
  /**
   * 发货地-市(2级)
   */
  deliveryCityAddressId?: number;
  /**
   * 发货地-街(4级)
   */
  deliveryStreetAddressId?: number;
  /**
   * 承诺发货时间 HOUR
   */
  deliveryTime?: number;
  /**
   * 分销商品运费收入模版 1:自有运费收入模版 2:供应商运费模版
   */
  distributionGoodsFareTemplateType?: number;
  /**
   * 状态 1-启用 0-禁用
   */
  enable?: boolean;
  /**
   * 创建时间
   */
  gmtCreate?: string;
  /**
   * 修改时间
   */
  gmtModified?: string;
  /**
   * id
   */
  id?: number;
  /**
   * 主营类目
   */
  mainBusinessCategoryArr?: number[];
  /**
   * 商家简介
   */
  merchantDescription?: string;
  /**
   * 最后修改人用户id
   */
  modifiedUserId?: number;
  /**
   * 最后修改人用户名
   */
  modifiedUserName?: string;
  /**
   * 公告
   */
  notice?: string;
  /**
   * 上架商品数
   */
  onlineGoodsSpuCount?: number;
  /**
   * 截单说明
   */
  orderCutoffExplanation?: string;
  /**
   * 截单时间
   */
  orderCutoffTime?: string;
  /**
   * 支持密文平台
   */
  platformSupportEncryptArr?: string;
  /**
   * 合作前须知
   */
  precautionsBeforeCooperation?: string;
  /**
   * 支持在线支付
   */
  supportOnlinePay?: number;
  /**
   * 租户id
   */
  tenantId?: number;
  /**
   * 商家标签
   */
  tenantTagArr?: number[];
  /**
   * 修改类型
   */
  updateType: BmsDistributionMallUpdateType;
};

export enum BmsDistributionMallUpdateType {
  '修改联系人信息' = '1',
  '修改分销运费' = '2',
  '修改公告' = '3',
  '修改合作说明' = '4',
}

export type DistributionMallSpuVO = {
  /**
   * 商品的id
   */
  goodsSpuId: string;
  /**
   * 官方类目名称
   */
  categoryName?: string;
  /** 是否有控价 */
  priceControlStatus?: number;
  /**
   * id
   */
  id: string;
  /**
   * ISBN
   */
  isbn?: string;
  /**
   * 是否分销
   */
  isDistribution?: boolean;
  /**
   * 商品主图-首图
   */
  mainFirstImg?: string;
  /**
   * 商城置顶状态
   */
  mallPin?: NumericBool;
  /**
   * 上架时间
   */
  onlineTime?: string;
  /**
   * 下架时间
   */
  offlineTime?: string;
  /**
   * 下架用户名称
   */
  offlineUserName?: string;
  /**
   * 下架用户ID
   */
  offlineUserId?: string;
  /**
   * 资料完善平台
   */
  platformDataCompleteArr?: string;
  /**
   * 通用铺货资料id
   */
  platformDistributionSpuId: string;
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
  platformProhibitArr?: string;
  /**
   * 出版社名称
   */
  publisherName?: string;
  /**
   * 运费收入模版名称
   */
  shippingTemplateName?: string;
  /** 运费收入模版id */
  shippingTemplateId?: string;
  /**
   * 库存
   */
  stock?: number;
  /**
   * 供应商运费模版名称
   */
  supplierShippingTemplate?: string;
  /** 供应商运费模版id */
  supplierShippingTemplateId?: string;
  /**
   * 供货状态
   */
  supplierStatus?: MarketGoodsSupplierStatus;
  /**
   * 供应商库存
   */
  supplierStock?: number;
  /**
   * 分销商品所属供应商租户id
   */
  supplierTenantId?: number;
  /**
   * 商品平台标签信息
   */
  tagList?: Array<BasicTagVO>;
  /** 可见规则类型 */
  visibleRuleType?: number;
  /** 可见规则子类型 */
  visibleRuleSubType?: number;
  /** 选品规则类型 */
  selectRuleType?: number;
  /** 选品规则JSON */
  platformSelectRuleInfo?: string;
  /** 可见规则JSON */
  platformVisibleRuleInfo?: string;
  /** 是否组合 */
  type?: number;
};

export enum MarketGoodsSupplierStatus {
  '供货中' = 1,
  '部分供货' = 2,
  '停止供货' = 3,
}

export type BmsDistributionMallSearchParams = CommonTableRequestParams & {
  /**
   * 支持售后服务
   */
  afterSaleSupport?: boolean;
  /**
   * 公司名称
   */
  companyName?: string;
  /**
   * 商品专区id
   */
  contentZoneId: string;
  /**
   * 合作状态
   */
  cooperateStatus?: number;
  /**
   * 二级地址id集合
   */
  deliveryCityAddressIdList?: string[];
  /** 发货地址id */
  deliveryAddressId?: string;
  /**
   * 收藏状态
   */
  favorite?: number;
  /**
   * 主营类目
   */
  mainBusinessCategoryIdList?: string[];
  sortType: DistributionMallSortType;
  /**
   * 是否支持在线支付
   */
  supportOnlinePay?: boolean;
  /**
   * 平台推荐标签
   */
  tagIdList?: string[];
};

export type BmsDistributionMallSearchVO = {
  distributionMallId?: string;
  tenantName?: string;
  tenantId: string;
  afterSaleSupport?: boolean;
  companyLogo?: string;
  mainBusinessCategoryArr?: string;
  platformSupportEncryptArr?: Array<PlatformVO>;
  merchantDescription?: string;
  onlineGoodsSpuCount?: number;
  cooperateDistributorCount?: number;
  /** 承诺发货时间 HOUR */
  deliveryTime?: number;
  deliveryAddress?: string;
  goodsList?: MarketGoodsSpuCardVO[];
  mainBusinessCategoryList?: GoodsCategoryDTO[];
  tagList?: CustomerTagVO[];
  favorite?: number;
  cooperateStatus?: CooperativeStatusEnum;
};

/** 供应商分销商城排序枚举 */
export enum DistributionMallSortType {
  '内容专区' = 1,
  '上架商品数降序' = 2,
  '上架商品数升序' = 3,
  /** 内容专区排序 */
  '合作商家数降序' = 4,
  /** 定价降序 */
  '合作商家数升序' = 5,
}

export type MarketGoodsSpuInMallVO = {
  /**
   * 官方类目名称
   */
  categoryName?: string;
  /**
   * id
   */
  id?: string;
  /**
   * ISBN
   */
  isbn?: string;
  /**
   * 是否分销
   */
  isDistribution?: boolean;
  /**
   * 商品主图-首图
   */
  mainFirstImg?: string;
  /**
   * 商城置顶状态
   */
  mallPin?: NumericBool;
  /**
   * 上/下架时间
   */
  onlineTime?: string;
  /**
   * 资料完善平台
   */
  platformDataCompleteArr?: string;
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
  platformProhibitArr?: string;
  /**
   * 控价状态
   */
  priceControlStatus?: NumericBool;
  /**
   * 出版社名称
   */
  publisherName?: string;
  /**
   * 收入 运费模版名称
   */
  shippingTemplateName?: string;
  /**
   * 库存
   */
  stock?: number;
  /**
   * 分销商品所属供应商 查出id
   */
  supplierName?: string;
  /**
   * 供应商运费模版名称
   */
  supplierShippingTemplate?: string;
  /**
   * 供货状态
   */
  supplierStatus?: MarketGoodsSupplierStatus;
  /**
   * 供应商库存
   */
  supplierStock?: number;
  /**
   * 商品平台标签信息
   */
  tagList?: BasicTagVO[];
};

export type BmsDistributionMallSortParams = {
  cur?: string[];
  next?: string;
  pre?: string;
};

export type DistributionMallSkuVO = {
  /**
   * 商品的id
   */
  goodsSpuId: string;
  /**
   * 基础分销价格
   */
  basicDistributionPrice?: number;
  /**
   * 官方类目名称
   */
  categoryName?: string;
  /**
   * 成本价
   */
  costPrice?: number;
  /**
   * 是否分销  逻辑字段 判断supplier_tenant_id是否为空
   */
  isDistribution?: boolean;
  /**
   * 规格图
   */
  goodsSkuImg?: string;
  /**
   * id
   */
  id?: string;
  /**
   * 最低售价
   */
  lowestPrice?: number;
  /**
   * 上架时间
   */
  onlineTime?: string;
  /**
   * 等级分销价
   */
  platformDistributionPriceExtensionDTOList?: Array<DistributionPriceExtension>;
  /**
   * 通用铺货资料规格id
   */
  platformDistributionSkuId?: string;
  /**
   * 通用铺货资规格名称
   */
  platformDistributionSkuName?: string;
  /**
   * 通用铺货资料规格编码
   */
  platformDistributionSkuNo?: string;
  /**
   * 通用铺货资料id
   */
  platformDistributionSpuId?: string;
  /**
   * 通用铺货资料名称
   */
  platformDistributionSpuName?: string;
  /**
   * 通用铺货商品编码
   */
  platformDistributionSpuNo?: string;
  /**
   * 控价状态 0 未控价 1 已控价 在
   */
  priceControlStatus?: boolean;
  /**
   * 收入运费模版
   */
  shippingTemplateId?: string;
  /**
   * 收入 运费模版名称
   */
  shippingTemplateName?: string;
  /**
   * 标准价格
   */
  standardPrice?: number;
  /**
   * 库存
   */
  stock?: number;
  /**
   * 分销商品所属供应商 查出id
   */
  supplierName?: string;
  /**
   * 供应商运费模版名称
   */
  supplierShippingTemplate?: string;
  /**
   * 供应商运费模版ID
   */
  supplierShippingTemplateId?: string;
  /**
   * 供货状态 在spu
   */
  supplierStatus?: MarketGoodsSupplierStatus;
  /**
   * 供应商库存
   */
  supplierStock?: number;
  /**
   * 重量，保留3位小数，单位g
   */
  weight?: number;
  /** 是否组合 */
  type?: number;
};
