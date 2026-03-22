import type {
  DataImageNumberType,
  DistributionLevel,
  DistributionTypeEnum,
  GoodsCombineType,
  DistributionGoodsUnionType,
} from '@slt/utils';
import type { CalculatePriceInputBasicPrice } from '@slt/biz-ui';
import type { CommonRecord } from 'packages/base-utils/src';

export type ValidateBOSItem = {
  error: boolean;
  code: string;
  name: string;
  message: string;
  messages?: string[];
  platformItemId?: string;
};

export type BasicDistributionMaterialSyncGoodsDTO = {
  validateBOS: ValidateBOSItem[];
};

export type AddOrUpdateParams = {
  sourceConfig?: string;
  distributionType?: DistributionTypeEnum;
  /** 页面请求随机唯一key */
  uniqueKey?: string;

  /** 数据库id，新增不需要传 */
  id?: string;

  /** 资料编号 */
  distributionSpuCode: string;

  /** 资料名称 */
  distributionSpuName: string;

  /** 官方类别Id */
  categoryId?: number;

  /** 官方类别名称 */
  categoryName?: string;

  /** 商品编码 */
  goodsId?: string;

  /** 运费模版Id */
  shippingTemplateId?: number;

  /** 运费模版名称 */
  shippingTemplateName?: string;

  /** 宝贝链接 */
  listingLink?: string;

  /** 同步商品名称，枚举见同步枚举，默认同步 */
  syncItemName?: number;

  /** 同步规格名称，枚举见同步枚举 */
  syncSpecificationName?: number;

  /** 同步重量名称，枚举见同步枚举 */
  syncWeight?: number;

  /** 同步库存，枚举见同步枚举 */
  syncStock?: number;

  /** 同步成本价，枚举见同步枚举 */
  syncCostPrice?: number;

  /** 同步最低售价，枚举见同步枚举 */
  syncMinPrice?: number;

  /** 同步标准手机价，枚举见同步枚举 */
  syncStandPrice?: number;

  /** 同步基础分销价，枚举见同步枚举 */
  syncBasicDistributionPrice?: number;

  /** 同步分级分销价，枚举见同步枚举 */
  syncDistributionPrice?: number;

  /** 供应商id */
  supplierId?: number;

  /** 供应商名称 */
  supplierName?: string;

  /** 资料介绍 */
  distributionSpuInformation?: DistributionSpuInformation;

  /** 资料图片与视频 */
  distributionMaterials?: DistributionMaterial[];

  /** 资料规格明细 */
  distributionSku?: DistributionSku[];
  /** 同步电商平台铺货资料 */
  rolloutDataMaterialSyncReq?: CommonRecord;
  combinationSourceSkuId?: string;
};

export interface DistributionSpuInformation {
  /** 推荐文案 */
  recommendedCopy?: string;
  /** 商品描述 */
  productDescription?: string;
}

export interface DistributionMaterial {
  /** 资料图片地址 */
  url?: string;
  materialType?: DataImageNumberType;

  /** 顺序 */
  orderDesc?: number;
}

export interface DistributionSku {
  key?: string;
  id?: string;
  goodsSkuId?: string;
  /** 规格图 */
  imageUrl?: string;

  /** 规格编号 */
  distributionSkuCode?: string;

  /** 规格名称 */
  distributionSkuName?: string;

  /** 重量 */
  weight?: number;

  /** 库存 */
  stock?: number;

  /** 成本价 */
  costPrice?: number;

  /** 最低售价 */
  lowestPrice?: number;

  /** 标准价 */
  standardPrice?: number;

  /** 基础分销价 */
  basicDistributionPrice?: number;

  /** 多级分销价 */
  distributionPriceExtensions?: DistributionPriceExtension[];
}

export interface DistributionPriceExtension {
  /** 分销级别 */
  extensionKey?: DistributionLevel;

  /** 分销价 */
  extensionValue?: number;
  /**
   * 规格skuID
   */
  distributionSkuId?: number;
  /**
   * 商品spuID
   */
  distributionSpuId?: number;
}

export interface DistributionDetailDTO {
  redistributionStatus?: number;
  /** 数据库id */
  id: string;

  /** 资料编号 */
  distributionSpuCode: string;

  /** 资料名称 */
  distributionSpuName: string;

  /** 官方类别Id */
  categoryId?: string;

  /** 官方类别名称 */
  categoryName?: string;

  /** 商品编码 */
  goodsId: string;

  /** 编码 */
  goodsNo?: string;

  /** 名称 */
  goodsName?: string;
  /** 组合商品明细商品skuId */
  combinationSourceSkuId?: string;

  /**
   * 组合品明细商品编码
   */
  combinationSourceGoodsNo?: string;

  /**
   * 当前铺货资料选择的商品
   * 主要是组合品时是用户选择的某个商品
   */
  rolloutGoodsId: string;

  /** 运费模版Id */
  shippingTemplateId?: number;

  /** 运费模版名称 */
  shippingTemplateName?: string;

  /** 宝贝链接 */
  listingLink?: string;

  /** 同步商品名称，枚举见同步枚举，默认同步 */
  syncItemName?: number;

  /** 同步规格名称，枚举见同步枚举 */
  syncSpecificationName?: number;

  /** 同步重量名称，枚举见同步枚举 */
  syncWeight?: number;

  /** 上架状态 */
  marketStatus?: number;

  /** 同步库存，枚举见同步枚举 */
  syncStock?: number;

  /** 同步成本价，枚举见同步枚举 */
  syncCostPrice?: number;

  /** 同步最低售价，枚举见同步枚举 */
  syncMinPrice?: number;

  /** 同步标准手机价，枚举见同步枚举 */
  syncStandPrice?: number;

  /** 同步基础分销价，枚举见同步枚举 */
  syncBasicDistributionPrice?: number;

  /** 同步分级分销价，枚举见同步枚举 */
  syncDistributionPrice?: number;

  /** 启用状态，默认0：启用状态 */
  status: number;

  /** 供应商供货状态 */
  supplier_status?: number;

  /** 供应商id */
  supplierId?: number;

  /** 供应商名称 */
  supplierName?: string;

  /** 商品类型 */
  type: GoodsCombineType;

  /** 商品来源 */
  distributionType: DistributionTypeEnum;

  /** 资料介绍 */
  distributionSpuInformation?: DistributionSpuInformation;

  /** 资料图片与视频 */
  distributionMaterials?: DistributionMaterial[];

  /** 资料规格明细 */
  distributionSku?: DistributionSku[];

  /** 创建时间 */
  gmtCreate: Date;

  /** 更新时间 */
  gmtModified: Date;
  /**
   * 关联素材包id
   */
  resourceId?: string;
  /**
   * 关联素材包名称
   */
  resourceName?: string;
  /** 定价 */
  pricingPrice?: number;
  goodsUnionType: DistributionGoodsUnionType;
}

export interface DistributionFindMaterialInfoPageDTO {
  // 资料id
  id: number;

  // 主图
  mainImageUrl?: string;

  // 商品编码
  code: string;

  // 资料名称
  name: string;

  // 关联商品
  goodsName: string;

  // 库存数
  stock: number;

  // 官方类目
  category?: string;

  // 所属供应商
  supplierName: string;

  // 供应商状态
  supplierStatus: string;

  // 资料状态
  status: number;

  // 资料来源
  source: number;

  // 创建时间
  gmtCreate: string; // 或者使用 Date 类型
}

export interface DistributionFindMaterialSkuPageDTO {
  // 资料id
  id: number;
  skuId?: string;
  skuName?: string;

  // 规格图
  mainImageUrl?: string;

  // 商品编码
  code: string;

  // 资料名称
  name: string;

  // 关联商品
  goodsName: string;

  // 官方类目
  category?: string;

  // 供应商
  supplierName?: string;

  // 供货状态
  supplierStatus?: number;

  // 收入运费模版
  incomeFreightTemplate?: string;

  // 成本运费模版
  costFreightTemplate?: string;

  // 库存
  stock: number;

  // 重量
  weight?: number;

  // 成本价
  costPrice?: number;

  // 最低售价
  lowestPrice?: number;

  // 标准售价
  standardPrice?: number;

  // 基础分销价
  basicDistributionPrice?: number;

  // 资料状态
  status: number;

  // 资料来源
  source: number;

  // 创建时间
  gmtCreate: string;

  // 分销价级别
  distributionPrices?: DistributionPriceExtension[];
}

interface MaterialEnumVO {
  value: CalculatePriceInputBasicPrice;
  label: string;
}

export interface DistributionFindEnumsDTO {
  /** 资料状态枚举 */
  status: MaterialEnumVO[];
  /** 供应商供货状态枚举 */
  supplierStatus: MaterialEnumVO[];
  /** 资料来源枚举 */
  sources: MaterialEnumVO[];
  /** 操作类型枚举 */
  operator: MaterialEnumVO[];
  /** 价格类型枚举 */
  priceTypes: MaterialEnumVO[];
}

export type DistributionUpdateSupplierSettingParams = {
  ids: string[];
  configScope: number;
  status: number;
  distributionInfoList?: Array<{
    distributionId: string;
    distributionName: string;
  }>;
};

export type CalMaterialAmount = {
  /** 弹窗选择的价格类型 */
  amountType: number;
  /** 需要修改的项 */
  modifyPriceType: number;
  percent?: number;
  operator?: number;
  amount?: number;
};

/**
 * GoodsDeListingRequest
 */
export interface BasicDistributionDeListingParams {
  /**
   * 其他的时候使用 其余不使用
   */
  offlineMessage?: string;
  /**
   * 需要下架的原因id
   */
  deListingReasonIdList: number[];
  /**
   * 资料id
   */
  goodsDistributionSpuIdList: string[];
  [property: string]: any;
}

export type DistributionOnlineItem = {
  /** 铺货资料ID */
  id: number;

  /** 铺货SKUID */
  distributionSkuId?: number;

  /** 商品ID */
  goodsId?: number;

  /** 商品编码 */
  distributionSpuCode?: string;

  /** 商品名称 */
  distributionSpuName?: string;

  /** 商品SKU编码 */
  distributionSkuCode?: string;

  /** 商品SKU名称 */
  distributionSkuName?: string;

  /** 定价 */
  pricingPrice?: number;

  /** 库存 */
  stock?: number;

  /** 成本价 */
  costPrice?: number;

  /** 基础分销价 */
  basicDistributionPrice?: number;

  /** 供货状态 */
  supplierStatus?: number;

  /** 上架状态 */
  marketStatus?: number;
  extensionPriceBOS?: Array<{ extensionKey: string; extensionValue: number }>;
};

export type DistributionOnlineResultDTO = {
  abnormalProductCount?: number;
  completeInfoCount?: number;
  unsatisfiedConditionCount?: number;
  completeInfoItems?: DistributionOnlineItem[];
  unsatisfiedCondition?: {
    basicDistributionPriceIsZero?: DistributionOnlineItem[];
    reOnLineList?: DistributionOnlineItem[];
    noMainImages?: DistributionOnlineItem[];
    disLevelExceedsTwo?: DistributionOnlineItem[];
    stoppedSupplying?: DistributionOnlineItem[];
  };
  abnormalProductItem?: {
    baseDistributionPriceGreaterThanPricing?: DistributionOnlineItem[];
    distributionPriceGreaterThanCost?: DistributionOnlineItem[];
  };
  onlineList: string[];
};

export type BasicDistributionBatchOfflineParams = {
  /**
   * 商品Id
   */
  ids?: string[];
  offlineList?: string[];
  offlineMessage?: string;
  type?: DistributionOfflineType;
};

export enum DistributionOfflineType {
  '仅下架' = 1,
  '下架商品并停止供货' = 2,
}

export type DistributionRulesVO = {
  /**
   * 1:按分销等级 2:手工指定
   */
  detailType?: number;
  /**
   * 分销可见规则详情
   */
  distributionVisibleRuleDetail?: DistributionVisibleRuleDetail;
  /**
   * ID
   */
  id?: string;
  /**
   * 铺货资料ID
   */
  platformDistributionSpuId?: string;
  /**
   * 1: 已合作分销商 2:指定分销商 3:排除分销商
   */
  subType?: number;
  /**
   * 1:所有人可见 2:我的分销商可见
   */
  type?: number;
};

/**
 * 分销可见规则详情
 */
export type DistributionVisibleRuleDetail = {
  /**
   * todo 一级二级分销商
   */
  distributionLevel?: number;
  /**
   * 手工指定分销商 分销商ID列表
   */
  distributorInfoList?: DistributorInfo[];
};

export type DistributorInfo = {
  distributorName?: string;
  id?: string;
};

export type ExistPlatformsDTO = {
  existPlatformTypes: number[];
};
