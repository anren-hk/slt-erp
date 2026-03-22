import type { CooperativeStatusEnum, PlatformTypeEnum } from '@slt/utils';

export type * from './platformTaobao.interface';
export type * from './platformPdd.interface';
export type * from './platformDouYin.interface';
export type * from './platformXiaoHongShu.interface';
export type * from './platformKwai.interface';
export type * from './platformWeiXin.interface';

export interface PlatformCategoryItem {
  categoryId: string;
  categoryName: string;
  id: string;
  leaf: boolean;
  parentCategoryId: string;
}

export interface RolloutSku {
  id: string;
  code?: string;
  name?: string;
  price?: string | number;
  quantity?: string | number;
  barcode?: string;
  costPrice?: string | number;
  skuId?: string;
  skuName?: string;
  skuImg?: string;
  props?: Record<string, string>;
  extPrice?: string | number;
}

export interface PriceConf {
  priceType: number;
  priceProportion: number;
  priceExtraType: number;
  priceExtraValue: number;
}

export interface PlatformRolloutShopInfoData {
  name: string;
  articleNo: string;
  titleCutOff: boolean;
  dgPriceConf: PriceConf;
  pdgPriceConf: PriceConf;
  singleBuyPdgPriceConf: PriceConf;

  singleBuyDgPriceConf: PriceConf;
  priceRoundOff: number;
  priceDecimalPlaces: number;
  platformSpuId: string;
  stockValue: number;
  stockCustomCount: number;
  startSaleType: string;
  reduceType: string;
  preSellType: string;
  deliveryDelayDay: string;
  payType: string;
  stuffStatus: number;
  rolloutSkuList: RolloutSku[];
  whiteBackGroundPicUrl: string;
  pic: string;
  description: string;
  categoryLeafId: string;
  categoryList: Array<{
    categoryId: string;
    categoryName: string;
  }>;
  specName: string;
  platformDistributionSpuId: string;
  platformDistributionSpuNo: string;
  propertiesMap: Record<string, Array<{ name: string; value: number }>>;
  afterSaleService: {
    supply_day_return_selector: string;
  };
  submitSchemaValueMap: Record<string, string>;
  goodsName: string;
  outerGoodsId: string;
  goodsType: string;
  marketPrice: string;
  customerNum: string;
  secondHand: string;
  twoPiecesDiscount: string;
  carouselGallery: string[];
  detailGallery: string[];
  images: string[];
  imageDescriptions: string[];
  transparentImage: string;
  isRefundable: boolean;
  isFolt: boolean;
  freeReturn: number;
  shippingGrossWeight: number;
  properties: any[];
  attributes: {
    propertyId: string;
    name: string;
    value?: string;
    valueId?: string;
    valueList?: {
      value: string;
      valueId: string;
    }[];
  }[];
  brands?: {
    brandId: string;
    brandName: string;
    shopId: string;
    shopName: string;
  }[];
  title?: string;
  itemNum?: string;
  imgUrls?: string[];
  introduction?: string;
  saleAttrs?: { attrId: string }[];
  saleAttrIdWhichBindImg?: string;
  saleAttrsImgMap?: Record<string, string[]>;
  skuSaleAttrs?: Record<
    string,
    { attrId: string; attrValueAlias: string; attrValueSeqNo: number }[]
  >;
  features?: Array<{ key: string; value: string }>;
  multiCateProps?: {
    attrId: string;
    attrValues: string[];
    expands: string[];
    units: string;
  }[];
  weight?: string;
  height?: string;
  length?: string;
  width?: string;
  [property: string]: any;
}

export interface PlatformRolloutShopInfoDTO {
  exist: boolean;
  data: PlatformRolloutShopInfoData;
}

export type BasicPlatformRolloutPreCheckParams = {
  rolloutWay: PlatformRolloutWayEnum;
  platformType: PlatformTypeEnum;
  targetIds: Array<string>;
};

export enum PlatformRolloutWayEnum {
  '通用铺货资料' = 1,
  '分销商品管理' = 2,
  '选品市场商品卡片' = 3,
  '选品市场商品详情' = 4,
  '选品市场分销商城' = 5,
  '选品市场待选品库' = 6,
}

export type BasicPlatformRolloutPreCheckDTO = {
  successList: Array<BasicPlatformRolloutPreCheckListVO>;
  failList: Array<BasicPlatformRolloutPreCheckListVO>;
};

export type BasicPlatformRolloutOperateBrandDTO = {
  data: {
    content: Array<{
      erpBrandId: string;
      brandName: string;
    }>;
  };
};

export type BasicPlatformRolloutPreCheckListVO = {
  url: string;
  reason: string;
  distribution?: boolean;
  platformDistributionId: string;
  platformDistributionName: string;
  actualGoodsSpuId?: string;
};

export type BasicPlatformRolloutBaseConfGetDTO = {
  id: string;
  platformType: PlatformTypeEnum;
  confValue: string;
  tenantId?: string;
  createUserId?: string;
  modifiedUserId?: string;
  delete?: boolean;
  gmtCreate?: string;
  gmtModified?: string;
};

/** 各平台铺货设置整合类型 */
export type PlatformRolloutConfValue = {
  /**
   * 商品标题过长时是否自动截取
   */
  titleCutOff?: boolean;
  /**
   * 上架方式，0 表示立即上架售卖，1 表示放入仓库 1
   */
  startSaleType?: string;
  /**
   * 价格类型，1 表示标准售价、2 表示基础分销价、3 表示成本价
   */
  priceType?: number;
  /**
   * 价格比例
   */
  priceProportion?: number;
  /**
   * 额外操作的价格类型，1 表示加，2 表示减
   */
  priceExtraType?: number;
  /**
   * 额外操作的价格值
   */
  priceExtraValue?: number;
  /**
   * 价格取整方式，1 表示保留小数，2 表示四舍五入取整
   */
  priceRoundOff?: number;
  /**
   * 小数位数，1 表示保留 1 位小数，2 表示保留 2 位小数
   */
  priceDecimalPlaces?: number;
  /**
   * 库存取值，1 表示平台资料库存，2 表示自定义库存
   */
  stockValue?: number;
  /**
   * 自定义库存数量
   */
  stockCustomCount?: number;
  /**
   * 订单库存计数方式，1 表示下单减库存，2 表示付款减库存
   */
  reduceType?: number;
  /**
   * 发货模式，0 表示现货发货模式
   */
  preSellType?: number;
  /**
   * 现货发货时间，9999 表示当日发，1 表示次日发，2 表示 48 小时
   */
  deliveryDelayDay?: number;
  /**
   * 运费模版数组
   */
  fareTemplates?: Array<FareTemplateVO>;
  /**
   * 宝贝类型，5 表示全新，6 表示二手
   */
  stuffStatus?: number;
  /**
   * 上架时间，0 表示立即上架，1 表示定时上架，2 表示放入仓库
   */
  startTime?: number;
  /**
   * 采购地，0 表示中国内地（大陆），1 表示中国港澳台地区及其他国家地区
   */
  globalStock?: number;
  /**
   * 额外加的价格
   */
  priceExtra?: number;
  /**
   * 发货时效，3 表示 24 小时内发货，0 表示 48 小时内发货，2 表示大于 48 小时发货
   */
  deliveryTimeType?: number;
  /**
   * 发货时间天数（3-30 天）
   */
  tbDeliveryTime?: number;
  /***
   * 承诺发货时间（ 秒），48小时或24小时，is_pre_sale为1时不必传; 48h: 172800, 24h: 86400
   */
  shipmentLimitSecond?: number;
  [key: string]: any;
};

export type FareTemplateVO = {
  /**
   * 店铺 ID
   */
  shopId?: string;
  /**
   * 店铺名称
   */
  shopName?: string;
  /**
   * 运费模版 ID
   */
  fareTemplateId?: string;
  /**
   * 运费模版名称
   */
  fareTemplateName?: string;
};

export type BasicPlatformRolloutExecuteRolloutParams = {
  rolloutWay: PlatformRolloutWayEnum;
  platformType: PlatformTypeEnum;
  targetIds: Array<string>;
  shopIds: Array<string>;
  actualRolloutConf: string;
  fixedSpuDatas?: string;
};

export type BasicPlatformRolloutExecuteRolloutDTO = {
  taskIds: Array<string>;
};

export type BasicPlatformRolloutTaskProgressVO = {
  taskId: string;
  shopName: string;
  totalCount: number;
  successCount: number;
  failCount: number;
  recordId: string;
  platformLogoUrl: string;
};
export type BasicPlatformRolloutGoodsDataSkuExtraDTO = {
  platformDistributionSkuId: string;
  basicDistributionPrice: string;
  costPrice: string;
  platformDistributionSkuCode: string;
  standardPrice: string;
  priceControls?: string[];
  distributionType?: number;
};

export type BasicPlatformRolloutAuthCheckResult = {
  platformDistributionId: string;
  platformDistributionCode?: string;
  platformDistributionName?: string;
  reason?: string;
  valid: boolean;
  cooperationStatus: CooperativeStatusEnum;
  supplierName: string;
};

export type BasicPlatformRolloutAuthCheckDTO = {
  checkResult: Record<string, BasicPlatformRolloutAuthCheckResult>;
};

export type BasicPlatformRolloutSupportTypesVO = {
  key: string;
  value: string;
  extra: string;
};

export interface UpdateMaterialReviewItem {
  platformType: number;
  shopId: string;
  platformSpuId: string;
  platformSpuName: string;
  platformSpuCode: string;
  distributionSpuId: string;
  distributionSpuName: string;
  distributionSpuCode: string;
  targetId: string;
  sourceImageList?: string[];
  targetImageList?: string[];
  reason?: string;
  shopName?: string;
}

export interface UpdateMaterialReviewResponse {
  allRollout: boolean;
  successList: UpdateMaterialReviewItem[];
  failList: UpdateMaterialReviewItem[];
}
