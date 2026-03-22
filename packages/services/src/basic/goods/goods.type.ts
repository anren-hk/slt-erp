import type { CommonRecord } from '@slt/base-utils';
import type {
  BooleanNumber,
  DistributionLevel,
  DistributionTypeEnum,
  GoodsCombineType,
  GoodsInfoStatisticsDimension,
  GoodsInfoSyncConfigField,
  GoodsInfoSyncConfigType,
  IsVolume,
} from '@slt/utils';
import type { OfficialGoodsType } from '../../boss/goods/category.type';
import type { IOption } from '@slt/base-ui';
import type { CustomFieldValue } from '../customField.interface';
import type { ShopGoodsLocalGoodsSettingDimensionEnum } from '../../basic/item.interface';
import type { CalMaterialAmount } from '../distribution.interface';

export enum CombinationGoodsPriceSource {
  明细 = 1,
  手动 = 2,
}

/** 商品信息公共请求参数 */
export type BasicGoodsPageCommonParams = CommonRecord & {
  /** 通用查询 关键词 商品名称、规格名称、isbn */
  commonQuery: string;
  /** 商品名称 */
  goodsName?: string;
  /** 商品编码 */
  goodsNo?: string;
  /** 商品编码是否精确匹配 1 代表 模糊 0 精确 */
  goodsNoVagueType?: number;
  /** ISBN */
  isbns?: string[];
  /** ISBN是否精确匹配 1 代表 模糊 0 精确 */
  isbnsVagueType: number;
  /** 图书名称 */
  bookName?: string;
  /** 商品类型 图书类、准图书类 */
  goodsTypeId?: string[];
  /** 商品标签 */
  productTagIds?: string[];
  /** 规格编码 */
  goodsSkuNoList?: string[];
  /** 规格名称 */
  goodsSkuName?: string;
  /** 选品市场分类 */
  bookCategoryId?: string;
};

/** 商品信息，公共数据统计请求参数 */
export type BasicGoodsTotalDataParams = BasicGoodsPageCommonParams & {
  /** 0 是查商品 1 规格的 */
  queryType: number;
};

/** 商品信息，公共数据统计返回字段 */
export type BasicGoodsTotalDataCommonResponse = {
  /** 实际库存合计 */
  totalQuantityNo: number;
  /** 库存金额合计 */
  totalBasicSellingPriceAmount: number;
  /** 可销售库存合计 */
  totalSellableQuantityNo: number;
  /** 可发货库存合计 */
  totalStockDeliver: number;
  /** 昨日销量 */
  salesOneDay: number;
  /** 7天销量 */
  salesSevenDay: number;
  /** 30天销量 */
  salesThirtyDay: number;
  /** 90天销量 */
  salesNinetyDay: number;
  /** 总销量 */
  salesTotal: number;
  /** 昨日退货量 */
  returnOneDay: number;
  /** 7天退货量 */
  returnSevenDay: number;
  /** 30天退货量 */
  returnThirtyDay: number;
  /** 90天退货量 */
  returnNinetyDay: number;
  /** 总退货量 */
  returnTotal: number;
  /** 采购在途 */
  stockPurchaseWayBalance: number;
  /** 调拨在途 */
  stockTransferWayBalance: number;
  /** 销退在途 */
  stockReturnWayBalance: number;
};

export type BasicGoodsPageSkuDTO = {
  goodsRemarks?: string;
  goodsShortName?: string;
  resourceName?: string;
  /**
   * 作者
   */
  author?: string;
  /**
   * 供货状态 1 全部供货、2部分供货、3停止供货
   */
  availability?: number;
  /**
   * 供货状态 名称
   */
  availabilityName?: string;
  /**
   * 商品条码
   */
  barcode?: string;
  /**
   * 基础分销价
   */
  basicDistributionPrice?: number;
  /**
   * 成本均价
   */
  basicSellingPrice?: number;
  /**
   * 库存金额
   */
  basicSellingPriceAmount?: number;
  /**
   * 图书名称
   */
  bookName?: string;
  /** 商品品牌信息 */
  brandInfoList?: {
    brandId: string;
    brandName: string;
  }[];
  /**
   * 商品类型
   * 1 普通 2 组合
   */
  type?: GoodsCombineType;
  /**
   * 分销类型
   * 1 自有 2 分销
   */
  distributionType?: DistributionTypeEnum;
  /**
   * 商品分类商品编码，关联商品信息左分类表
   */
  categoryCode?: number;
  /**
   * 商品分类名称
   */
  categoryName?: string;
  /**
   * 创建来源
   */
  createSource?: number;
  /**
   * 创建来源名称
   */
  createSourceName?: string;
  /**
   * 创建人ID
   */
  createUserId?: number;
  /**
   * 创建人名称
   */
  createUserName?: string;
  /**
   * 分销层级
   */
  distributionLevel?: number;
  /**
   * 状态
   */
  enable?: number;
  /** 分销价 */
  extensionPriceList?: GoodsExtensionPriceBO[];
  /**
   * 创建时间
   */
  gmtCreate?: string;
  /**
   * 商品名称
   */
  goodsName?: string;
  /**
   * 商品编码
   */
  goodsNo?: string;
  /**
   * 规格名称
   */
  goodsSkuName?: string;
  /**
   * 规格编码
   */
  goodsSkuNo?: string;
  /**
   * 标签信息
   */
  goodsSpuTagList?: GoodsSpuTagVO[];
  /**
   * 商品类型ID
   */
  goodsTypeId?: OfficialGoodsType;
  /**  */
  goodsId: string;
  /**
   * 商品类型名称
   */
  goodsTypeName?: string;
  /**
   * SKU ID
   */
  id: string;
  /**
   * ISBN，默认等于关键属性的 ISBN，置灰不支持编辑
   */
  isbn?: string;
  /**
   * 定价
   */
  price?: number;
  /**
   * 出版社ID
   */
  publisherId?: number;
  /**
   * 出版社名称
   */
  publisherName?: string;
  /**
   * 库存数量
   */
  quantityNo?: number;
  /**
   * 供应商库存
   */
  supplierStock?: number;
  /**
   * 组合品库存数量
   */
  saleStockNum?: number;
  /**
   * 固定成本价
   */
  referenceCost?: number | string;
  /** 最低售价 */
  lowestPrice?: number;
  /**
   * 根skuId
   */
  rootSkuId?: number;

  /**
   * 根spuId
   */
  rootSpuId?: string;
  /**
   * 可销售库存
   */
  sellableQuantityNo?: number;
  /**
   * 上级skuId
   */
  sourceSkuId?: string;
  /***上级spuId */
  sourceSpuId?: string;
  /**
   * 主图
   */
  specPicUrlList?: GoodsMaterialBO[];
  /**
   * 标准售价
   */
  standardPrice?: number;
  /**
   * 供应商名称
   */
  supplierName?: string;
  /**
   * 供应商id
   */
  supplierId?: string;
  /** 标签信息 */
  tagInfoList?: {
    type: number;
    productTagId: string;
    productTagName: string;
  }[];
  /**
   * 租户ID
   */
  tenantId?: number;
  /**
   * 公司名称
   */
  tenantName?: string;
  /**
   * 重量（g），保留 3 位小数
   */
  weight?: number;
  /***单据编号 */
  billNo?: string;
  /***单据id */
  billId?: string;
  /** 单据类型 */
  billType?: string;
  /** 主图 */
  mainPicUrlList?: GoodsMaterialBO[];
  /** 详情图 */
  detailPicInfoList?: GoodsMaterialBO[];
  /**前端生成的uid */
  uid?: string;
  /***采购价 */
  purchasePrice?: number;
  /***成本价 */
  costPrice?: number;
  /**是否是组合品 */
  combine?: boolean;
  /**组合品图片 */
  firstMainPicUrl?: string;
  /**订单展示方式 */
  orderDisplayType?: number;
  /** 品牌 */
  brandName?: string;
  /**商品数量  */
  goodsNum?: number;
  /** 商品税率 */
  taxRate?: string | number;
  /** 供应商信息 */
  skuSupplierInfoList?: Array<{
    supplierId: string;
    supplierName: string;
    preset: boolean;
    supplierSkuNo?: string;
    supplierSpuNo?: string;
    supplierRemark?: string;
  }>;
  /**仓库id */
  warehouseId: string;
};

/**
 * GoodsExtensionPriceBO
 */
export type GoodsExtensionPriceBO = CommonRecord & {
  /**
   * level1DistributionPrice 分销价格1
   * level2DistributionPrice 分销价格2
   * level3DistributionPrice 分销价格3
   * level4DistributionPrice 分销价格4
   * level5DistributionPrice 分销价格5
   */
  extensionKey?: string;
  extensionValue?: number;
};

/**
 * GoodsSpuTagVO
 */
export type GoodsSpuTagVO = CommonRecord & {
  productTagId?: string;
  productTagName?: string;
};

/**
 * GoodsMaterialBO
 */
export type GoodsMaterialBO = CommonRecord & {
  /**
   * 排序
   */
  orderDesc?: number;
  /**
   * 商品图片
   */
  url?: string;
};

export type BasicGoodsListSkuPriceParams = {
  /**
   * 单价计算场景枚举 1:出库单、2：订单
   */
  calculatePriceType?: number;
  /**
   * 供应商基础信息Id,自己作为供应商不用传
   */
  supplierBaseInfoId?: string;
  /**
   * 分销商基础信息Id
   */
  distributorBaseInfoId?: string;
  /**
   * 单据日期(匹配促销规则)
   */
  promotionDate?: string;
  /**
   * 规格信息
   */
  skuInfos?: SkuInfosDTO[];
  /**当前改动行的规格id */
  modifiedSkuIdList?: string[];
};

export interface SkuInfosDTO {
  /**商品可以重复选择,前端生成唯一id */
  uid?: string;
  /**
   * 规格ID
   */
  id?: string;
  /**
   * 规格数量
   */
  skuCount?: number;
}

export type BasicGoodsListSkuPriceDTO = {
  salePriceList?: BasicGoodsListSkuPriceDTOItem[];
  purchasePriceList?: BasicGoodsListSkuPriceDTOItem[];
};

export type BasicGoodsListSkuPriceDTOItem = {
  uid: string;
  /**规格ID */
  id: string;
  /**单价 */
  price: number;
  /**折扣 */
  discount: number;
  /**促销规则id */
  promotionStrategyId?: string;
  /**是否受促销影响 */
  promotionFlag?: boolean;
};

export type BasicGoodsCombinationDetailByIdsParams = {
  /**组合品id，逗号分隔 */
  ids: string;
};

export type BasicSubGoodsDTO = {
  id?: string;
  /** 组合品id */
  goodsId: string;
  /** 子商品规格id */
  sourceSkuId?: string;
  /** 子商品id */
  sourceSpuId?: string;
  /** 子商品名称 */
  goodsName?: string;
  /** 子商品编码 */
  goodsNo?: string;
  /** 子商品规格名称 */
  goodsSkuName?: string;
  /**  */
  unitPrice?: string;
  /**  */
  amount?: string;
  /** 子商品规格编码 */
  goodsSkuNo?: string;
  /** 子商品数量 */
  goodsNum?: string;
  /** 是否是赠品 1 | 0 */
  gift?: number;
  /** 子商品分摊比例 */
  apportionmentRatio?: number;
  /** isbn */
  isbn?: string;
  /** 图书名称 */
  bookName?: string;
  /** 出版社 */
  publisherName?: string;
  /** 作者 */
  author?: string;
};

export type BasicGoodsCombinationDetailByIdsDTO = {
  /**组合品id */
  goodsId: string;
  goodsNo: string;
  goodsName: string;
  goodsCombinationDetailVOList: BasicSubGoodsDTO[];
};

export type BasicGoodsDistributionLevelPriceFindOneDTO = {
  id: string;
  extensionRule: string;
  type: number;
};

/** 系统配置-商品配置参数 */
export type GoodsChangeConfigUpdateParams = {
  id?: number;
  /** 租户id */
  tenantId?: number;
  /** 自动引用 */
  autoReference: boolean;
  /** 自动更新 */
  autoUpdate: boolean;
};

/** 系统配置-商品同步配置 */
export type GoodsChangeSyncConfigByTypeDTO = {
  id?: string;
  /** 自动同步 */
  enable?: BooleanNumber;
  /** 同步类型 */
  type?: GoodsInfoSyncConfigType;
  // 定价取值来源
  pricingPriceSource?: CombinationGoodsPriceSource;
  //固定成本价取值来源 :
  referenceCostSource?: CombinationGoodsPriceSource;
  //明细单价取值来源
  selfUnitPriceType?: number | string;
  disUnitPriceType?: number | string;
  unitPriceSource?: CombinationGoodsPriceSource;
  itemToLocalType?: ShopGoodsLocalGoodsSettingDimensionEnum;
  selfComField09Source?: number;
  selfComField10Source?: number;
  selfComField11Source?: number;
  weightSource?: number;
  standardPriceSource?: number;
} & Partial<Record<`${GoodsInfoSyncConfigField}`, boolean>>;

/** 系统配置-修改商品同步配置 */
export type GoodsChangeConfigSyncSaveOrUpdateParams = {
  /** 商品ids */
  goodsIdList?: string[];
  goodsSkuIdList?: string[];
  goodsSkuNoList?: string[];
} & GoodsChangeSyncConfigByTypeDTO;

export type BasicGoodsListQueryParams = {
  /** 通用查询: 关键词 商品名称、规格名称、isbn */
  commonQuery?: string;
  /** 商品名称 */
  goodsName?: string;
  /** 分类编码 */
  categoryId?: string;
  /** 商品编码 */
  goodsNo?: string[];
  /** 商品编码是否精确匹配 1 代表 模糊 0 精确 */
  goodsNoVagueType?: number;
  /** ISBN */
  isbns?: string[];
  /** isbn是否精确匹配 1 代表 模糊 0 精确 */
  isbnsVagueType?: number;
  /** 图书名称 */
  bookName?: string;
  /** 供货状态 1 全部供货、2部分供货、3停止供货 */
  availability?: number[];
  /** 商品类型 图书类、准图书类 */
  goodsTypeId?: number[];
  /** 商品标签 多选 */
  productTagIds?: number[];
  /** 启用状态 0 否 1 是 */
  enable?: number;
  /** 草稿状态 0否草稿，1是草稿 */
  draft?: number;
  /** 商品类型 1 自有商品，2 分销商品 */
  distributionType?: DistributionTypeEnum;
  /** 供应商ID */
  supplierIds?: number[];
  /** 资料ID */
  booksId?: number;
  /** 客户类型 1 供应商 2 客户 */
  merchantType?: number;
  /** 供应商Id */
  supplierId?: number;
  /** 供应商名称 */
  supplierName?: string;
  /** 分销商Id */
  distributorId?: string;
  /** 商品类型 2 代表组合 不传查全部 */
  type?: GoodsCombineType;
  /** 分销控价 0 无控价 1 有控价 */
  priceControlStatus?: number;
  /** 资料禁售平台Id列表 */
  prohibitPlatformCode?: string;
  /** 资料完善平台code */
  completedPlatformCode?: string;
  /** 店铺Id */
  shopId?: number;
  /** 是否同步库存 */
  stockSync?: boolean;
  /** 商品规格编码列表 */
  goodsSkuNoList?: string[];
  /** 规格编码-批量判断 */
  goodsSkuNoListVagueType?: number;
  /** 商品规格名称 */
  goodsSkuName?: string;
};

/** 批量修改基本信息，查询参数 */
export type BasicModifyBaseInfoParams = {
  /**
   * 选品市场分类
   */
  bookCategoryId?: string;
  /**
   * 商家自建分类
   */
  categoryCode?: string;
  /**
   * 商品id列表
   */
  spuIdList?: string[];
  /**
   * 供应商id
   */
  supplierIdList?: string[];
  /** 商品税率 */
  taxRate?: number;
  /**商品备注 */
  goodsRemarks?: string;
};

/** 批量添加商品名称前后缀，查询参数 */
export type BasicBatchModifyGoodsNameParams = {
  spuIdList: string[];
  /**
   * 修改类型
   * 1:前缀
   * 2:后缀
   */
  modifyType: number;
  modifyName: string;
};

/** 批量修改商品品牌弹窗，查询参数 */
export type BasicGoodsBatchUpdateBrandParams = {
  /**
   * 品牌ID集合
   */
  brandId: string | number;
  brandName?: string;
  /**
   * 商品ID 集合
   */
  goodsIdList: string[];
  /**
   * 1添加 2 移除
   */
  operateType: number;
};

/** 批量修改商品出版社弹窗，查询参数 */
export type BasicGoodsBatchUpdatePressParams = {
  spuIdList: string[];
  /** 出版社id */
  publisherId: string;
};

/** 品牌数据 */
interface GoodsSpuBrandVO {
  id: string;
  value: string;
  brandId?: string;
  brandName?: string;
}

/** 规格信息 */
export type GoodsSkuDetailVO = {
  id?: string;
  extensionPriceList: {
    extensionKey: string;
    extensionValue: number;
  }[];
  specPicUrlList: {
    url?: string;
  }[];
  weight?: string;
  standardPrice?: number;
  lowestPrice?: number;
  basicDistributionPrice?: number;
  skuSupplierInfoList?: Array<{
    supplierId: string;
    supplierName: string;
    preset: boolean;
    supplierSkuNo?: string;
    supplierSpuNo?: string;
    supplierRemark?: string;
  }>;
  goodsSkuName?: string;
  goodsSkuNo?: string;
};

/** 分册信息 */
interface GoodsVolumeBO {
  id: string;
  booksIsbn?: string;
  volumeName?: string;
  volumeNo?: string;
}

/** 已铺货店铺列表 */
interface PlatformShopVO {
  id?: string;
}

/** 禁售平台和完整平台 */
interface PlatformVO {
  id?: string;
}

export interface GoodsSupplierInfoBO {
  /** 供应商id */
  supplierId: string;
  /** 供应商名称 */
  merchantCustomName?: string;
}

/** 根据商品ID 查询商品详情，请求参数 */
export type GoodsSpuVO = {
  category?: {
    label?: string;
    value?: string;
  };
  /** 定价 */
  price?: number;
  /** 出版时间 */
  publishDate?: string;
  /** 中国分类号 */
  chinaCategoryId?: string;
  /** 是否分册，1 是 0否 */
  isVolume?: IsVolume;
  /** 版次，正整数 */
  edition?: number;
  /** 印次，正整数 */
  impression?: number;
  /** 发行单位 */
  publishingCompany?: string;
  /** 成品尺寸（mm） */
  productWidth?: number;
  /** 成品尺寸（mm） */
  productLength?: number;
  /** 成品尺寸（mm） */
  productHeight?: number;
  /** 开本名称 */
  format?: string;
  /** 印刷时间 */
  printTime?: string;
  /** 语种Id */
  language?: string;
  /** 标签数据 */
  tagInfoList?: GoodsSpuTagVO[];
  /** 品牌数据 */
  brandInfoList?: GoodsSpuBrandVO[];
  /** 规格信息 */
  skuInfoList?: GoodsSkuDetailVO[];
  /** 分册信息 */
  booksVolumeList?: GoodsVolumeBO[];
  /** 作者介绍 */
  authorIntro?: string;
  /** 内容介绍 */
  contentIntro?: string;
  /** 目录 */
  catalog?: string;
  /** 媒体评论 */
  mediaReview?: string;
  /** 获奖信息 */
  awardInfo?: string;
  /** 商品条码 */
  barcode?: string;
  /** 商品分类商品编码，关联商品信息左分类表 */
  categoryCode?: number;
  /** 商家自建分类 */
  categoryName?: string;
  /** 商品引用资料 */
  booksId: string;
  /** 商品 编码 */
  goodsNo?: string;
  /** 商品 名称 */
  goodsName?: string;
  /** ISBN，默认等于关键属性的 ISBN，置灰不支持编辑 */
  isbn?: string;
  /** 固定成本价 */
  referenceCost?: number;
  /** 图书名称 */
  bookName?: string;
  publisher?: IOption;
  /** 出版社ID */
  publisherId?: number;
  /** 出版社名称 */
  publisherName?: string;
  /** 作者 */
  author?: string;
  /** 图书类目 ID，关联运营后台官方类目管理中图书类目的仅启用类目 */
  bookCategoryId?: number;
  /** 选品市场分类 */
  bookCategoryName?: string;
  /** 副书名 */
  subtitle?: string;
  /** 装帧 ID，关联运营后台资料属性管理中的装帧仅启用数据 */
  bindingId?: number;
  /** 装帧 ID name */
  bindingName?: string;
  /** 页数，正整数 */
  pageCount?: number;
  /** 字数（千字），正整数 */
  wordCount?: number;
  /** 版次 */
  editionName?: string;
  /** 印刷单位，限制 50 字内 */
  printingCompany?: string;
  /** 用纸规格（m），支持输入长和宽，正整数 */
  paperSpecificationLength?: number;
  /** 用纸规格（m），支持输入长和宽，正整数 */
  paperSpecificationWidth?: number;
  /** 用纸类型重量（g），保留 3 位小数 */
  paperWeight?: number;
  /** 用纸类型ID */
  paperTypeId?: number;
  /** 用纸类型名称 */
  paperTypeName?: string;
  /** 重量（g），保留 3 位小数 */
  weight?: string;
  /** 最低售价 */
  minimumPrice?: number;
  /** 标准售价 */
  standardPrice?: number;
  /** 基础分销价 */
  basicDistributionPrice?: number;
  /** 商品类型 1 自有商品，2 分销商品 */
  distributionType?: number;
  /** 供应商ID */
  supplierId?: number;
  /** 供应商名称 */
  supplierName?: string;
  /** 供货状态 1 全部供货、2部分供货、3停止供货 */
  availability?: number;
  /** 创建来源 */
  createSource: number;
  /** 创建来源名称 */
  createSourceName?: string;
  /** 上级skuId */
  sourceSpuId?: number;
  /** 跟skuId */
  rootSpuId?: number;
  /** 分销层级 */
  distributionLevel?: number;
  /** 1 普通商品、2 组合商品 */
  type?: number;
  /** 商品类型ID */
  goodsTypeId: OfficialGoodsType;
  /** 商品类型名称 */
  goodsTypeName: string;
  /** 库存数量 */
  quantityNo?: number;
  /** 成本均价 */
  basicSellingPrice?: number;
  /** 库存金额 */
  basicSellingPriceAmount?: number;
  /** 可销售库存 */
  sellableQuantityNo?: number;
  /** 状态 0: 否 1 启用 */
  enable?: number;
  /** 创建人名称 */
  createUserName?: string;
  /** 租户ID */
  tenantId?: number;
  /** 公司名称 */
  tenantName?: string;
  /** 创建时间 */
  gmtCreate?: string;
  /** 开本 */
  formatId?: number;
  /** 印张 */
  printCount?: number;
  /** 语种Id */
  languageId?: number;
  /** cip */
  cip?: string;
  /** 主图 */
  mainPicUrlList?: GoodsMaterialBO[];
  /** 详情图 */
  detailPicInfoList?: GoodsMaterialBO[];
  /** 草稿状态 0: 否 1 是 */
  draft?: number;
  /** 分销价扩展信息表 */
  extensionPriceList?: GoodsExtensionPriceBO[];
  /** 编辑推荐 */
  editorRecommendation?: string;
  /** 价格说明 */
  priceDescription?: string;
  /** 资料状态 */
  bookState?: number;
  /** 审核状态名称 */
  bookStateName?: string;
  /** 错误信息 */
  auditReason?: string;
  /** 是否同步铺货资料 */
  syncDistribution?: boolean;
  /** 关联素材包id */
  resourceId?: number;
  /** 关联素材包名称 */
  resourceName?: string;
  /** 平台铺货资料ID */
  platformDistributionId?: number;
  /** 平台铺货资料ID */
  platformDistributionName?: string;
  /** 分销控价 - 分销商品取供应商的控价信息 */
  priceControlFlag?: boolean;
  /** 供应商运费模板Id -提供分销商品查询 */
  supplierFareTemplateId?: number;
  /** 供应商运费模板名称 -提供分销商品查询 */
  supplierFareTemplateName?: string;
  /** 已铺货店铺列表 */
  rolloutShopList?: PlatformShopVO[];
  /** 禁售平台 */
  prohibitPlatformList?: PlatformVO[];
  /** 完善平台 */
  completePlatformList?: PlatformVO[];
  /** 是否同步库存 */
  syncStock?: boolean;
  /** 供应商库存 */
  supplierStock?: number;
  /** 是否对应过商品 */
  corresponding?: number;
  /** 供应商与分销商合作状态 */
  cooperateStatus?: number;
  babyLink?: string;
  /** 商品简名 */
  goodsShortName?: string;
  /** 商品备注 */
  goodsRemarks?: string;
  customFieldValueList: CustomFieldValue[];
};

export type SkuPriceList = {
  id: string;
  goodsId: string;
  referenceCost: string;
  createSourceName: string;
  availabilityName: string;
  syncStock: boolean;
  stockDeliver: number;
  price: string;
  skuNo: string;
  weight: string;
  standardPrice: string;
  lowestPrice: string;
  skuName: string;
  basicDistributionPrice: string;
  purchasePrice: string;
};

export type SkuNoChangeMatchOtherVO = {
  /**
   * 规格将修改以下信息，商品已关联平台铺货资料，将同步修改对应平台铺货资料规格
   */
  matchDisSkuIdList?: string[];
  /**
   * 修改规格编码的规格已被店铺商品手动绑定，如需解除映射请前往店铺商品管理手动解绑
   */
  matchItemSkuIdList?: string[];
  traceId?: string;
};

/***批量修改组合品 */
export type BatchUpdateGroupGoods = {
  bookCategoryId?: IOption;
  categoryCode?: IOption;
  printType?: number;
  orderDisplayType?: number;
  supplierIdList?: string[];
  stockSync?: boolean;
};

/**组合商品主表、明细表的分仓明细请求参数 */
export type BasicGoodsCombinationStockParams = {
  /**
   * 分类id
   */
  categoryId?: string;
  /**
   * 商品id
   */
  id: string;
  /**
   * 仓库id，逗号分隔
   */
  warehouseIds?: string;
  /**
   * 仓库类型
   */
  warehouseType?: string;
};

/**组合商品主表的分仓明细相应参数 */
export type BasicGoodsCombinationStockVO = {
  /**
   * 可发货库存
   */
  deliverStockNum: number;
  /**
   * 商品id
   */
  goodsId: string;
  /**
   * 实际库存
   */
  realStockNum: number;
  /**
   * 可销库存
   */
  saleStockNum: number;
  /**
   * 仓库id
   */
  warehouseId: string;
  /**
   * 仓库名字
   */
  warehouseName: string;
};

export type GoodsBatchUpdateInfo = CalMaterialAmount & {
  id: string;
  extensionKey?: DistributionLevel;
};

export type BasicGoodsBatchUpdatePriceCheckParams = {
  dimension: GoodsInfoStatisticsDimension;
  type: GoodsCombineType;
  updateList: GoodsBatchUpdateInfo[];
};

export type BasicGoodBatchUpdateReferenceCostParams = {
  filterContinue?: boolean;
  formula?: CalMaterialAmount;
  spuIdList?: string[];
  type?: GoodsCombineType.组合;
  distributionType?: DistributionTypeEnum;
  referenceCostSource?: CombinationGoodsPriceSource;
};

export type BasicGoodsCombinationDetailIdDTO = {
  /** 商品名称 */
  goodsName: string;
  /** ISBN */
  isbn: string;
  /** 图书名称 */
  bookName: string;
  /** 出版社名称 */
  publisherName: string;
  /** 定价 */
  pricingPrice: number | string;
  /** 数量 */
  goodsNum: number | string;
  /** 单价 */
  unitPrice: number | string;
  /** 是否赠品 */
  isGift: string | boolean;
  /** 是否赠品枚举：1 是 0 否 */
  gift?: number;
  /** 子商品分摊比例 */
  apportionmentRatio?: number;
};

export type BasicGoodsSkuSelectInputMoreVO = {
  id: string;
  goodsId: string;
  goodsNo: string;
  goodsName: string;
  goodsSkuNo: string;
  goodsSkuName: string;
  enable: 1 | 0; // 1:启用 0:禁用
  createSourceName: string;
  availabilityName: string;
  /** 商品类型： 2 代表组合 不传查全部 */
  type: number;
  /** 商品类型 1 自有商品，2 分销商品 */
  distributionType: number;
  syncStock: boolean;
  stockDeliver: number;
};
