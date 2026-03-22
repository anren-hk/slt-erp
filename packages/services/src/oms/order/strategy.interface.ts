import type { CommonRecord } from '@slt/base-utils';

export type OrderStrategyOption = {
  key: number | string;
  value: string;
};

export type OrderStrategyEnumDataDTO = {
  [key: string]: OrderStrategyOption[];
};

export type CommonAddressDTO = {
  /**类型,1-省, 2-市, 3-区, 4-镇, 5-详细地址 */
  addressType: number;
  /**末级地址名称 */
  lastAddressName?: string;
  /**末级地址id */
  lastAddressId?: string;
  /**额外信息 */
  extInfo?: string;
};

export type OrderStrategyDTO = {
  /** 创建人id */
  createUserId?: number;
  /** 创建人 */
  createUserName?: string;
  /** 是否启用 */
  enable?: boolean;
  /** 结束生效时间 */
  endEffectiveTime?: string;
  /** 创建时间 */
  gmtCreate?: string;
  /** 更新时间 */
  gmtModified?: string;
  /** 策略id */
  id?: number;
  /** 物流id */
  logisticsId?: number;
  /** 物流名称 */
  logisticsName?: string;
  /** 供应商id */
  merchantId?: number;
  /** 供应商名称 */
  merchantName?: string;
  /** 是否赠品倍增 */
  multiply?: boolean;
  /** 是否长期有效 */
  permanentValidity?: boolean;
  /** 分销判断策略-备注 */
  remark?: string;
  /** 拆分类型 */
  splitType?: number;
  /** 是否叠加计算 */
  stackingCalculate?: boolean;
  /** 开始生效时间 */
  startEffectiveTime?: string;
  /** 策略名称 */
  strategyName?: string;
  /** 策略编号 */
  strategyNo?: string;
  /** 优先级 */
  strategyOrder?: number;
  /** 策略类型 */
  strategyType?: number;
  /**  */
  type?: number;
  /** 是否生效 */
  validityStatus?: number;
  /** 仓库Id */
  warehouseId?: number;
  /** 仓库Id */
  warehouseName?: string;
};

export type OmsOrderStrategySelectPageListParams = {
  page?: number;
  pageSize?: number;
  /** 创建结束时间 */
  createEndTime?: string;
  /** 创建开始时间 */
  createStartTime?: string;
  /** 策略名称 */
  strategyName?: string;
  /** 策略编号 */
  strategyNo?: string;
  /** 是否启用 */
  enable?: boolean;
  /** 策略类型 */
  strategyType?: number;
  /** 规格编码 */
  skuNo?: string;
  /**包含商品编码 */
  spuNos?: string[];
  /**包含规格编码 */
  skuNos?: string[];
};

export type OmsOrderStrategyCreateUpdateParams = CommonRecord & {
  id?: string;
};

export type OmsOrderStrategyUpdateSwitchParams = {
  strategyType: number;
  ids: string[];
  enable: boolean;
};

export type StrategyFlagListDTO = {
  type: number;
};

export type StrategyRemarkListDTO = {
  content: string;
  type: number;
};

export type StrategyReachableAreaDTO = {
  reachableAreaId: string | number;
  reachableAreaWords: string;
  fatherAddressId: string;
};

export type StrategyGiftLadderSkuDetailDTO = {
  id?: string;
  skuId?: string;
  skuNo?: string;
  skuName?: string;
  eachGiftNumber?: string | number;
  totalGiftNumber?: string | number;
  remainingGiftNumber?: string | number;
};

export type StrategyGiftLadderDTO = {
  fullNumber?: string | number;
  totalLimitation?: boolean;
  skuIdSet: string[];
  ladderSkuDetails: StrategyGiftLadderSkuDetailDTO[];
};

export type OrderStrategyDetailDTO = {
  id?: string;
  /** 策略类型 */
  strategyType?: number;
  /** 策略编号 */
  strategyNo?: string;

  /** 策略名称 */
  strategyName?: string;
  /** 是否启用/订单智能合并(合并规则) */
  enable?: boolean;
  /** 优先级 */
  strategyOrder?: number | string;
  /** 生效时间-开始时间 */
  startEffectiveTime?: string;
  /** 生效时间-结束时间 */
  endEffectiveTime?: string;
  /** 生效时间-是否长期有效 */
  permanentValidity?: boolean;
  /** 最小订单重量 */
  minWeight?: number | string;
  /** 最大订单重量 / 合并规则-限制订单重量 */
  maxWeight?: number | string;
  /** 最小商品件数 */
  minGoodsNumbers?: number | string;
  /** 最大商品件数 */
  maxGoodsNumbers?: number | string;
  /** 最小商家实收 */
  minSellerRealIncome?: number | string;
  /** 最大商家实收 */
  maxSellerRealIncome?: number | string;
  /** 最小商品总数 */
  minGoodsTotal?: number | string;
  /** 最大商品总数 */
  maxGoodsTotal?: number | string;
  /** 最小买家实付 */
  minPaid?: number | string;
  /** 最大买家实付 */
  maxPaid?: number | string;
  /** 最小运费收入 */
  minFee?: number | string;
  /** 最大运费收入 */
  maxFee?: number | string;
  /** 包含规格编码/指定规格编码 */
  skuIncludeList?: { skuNo: string; skuId?: string }[];
  /** 包含商品编码 */
  spuIncludeList?: { spuNo: string; spuId?: string; skuId?: string }[];
  /** 包含商品标签 */
  spuTagIncludeList?: { spuTagId: string; spuTagName?: string }[];
  /** 排除商品标签 */
  spuTagExcludeList?: { spuTagId: string; spuTagName?: string }[];
  /** 包含旗帜 */
  flagList?: StrategyFlagListDTO[];
  /** 排除旗帜 */
  flagExcludeList?: StrategyFlagListDTO[];
  /** 卖家备注 */
  buyerNoteList?: StrategyRemarkListDTO[];
  /** 买家留言 */
  buyerRmarkList?: StrategyRemarkListDTO[];
  /** 排除订单标签(合并规则、拆单策略、智能审核) */
  tagExcludeList?: { tagId: string; tagName?: string }[];
  /** 包含订单标签 */
  tagIncludeList?: { tagId: string; tagName?: string }[];
  /** 店铺(预处理策略、智能审核策略) */
  shopList?: { shopId: string }[];
  /** 分销商(预处理&智能分仓-单选，其他页面多选) */
  distributionList?: { distributionId: string }[];
  /** 订单来源(智能审核、智能快递) */
  srcChannelList?: { srcChannelType: number }[];
  /** 订单类型/业务类型(智能审核、智能快递) */
  businessList?: { businessType: number }[];
  // ===========预处理策略==========
  // /** 无商品对应关系 */
  // noGoodsMapping?: boolean;
  // /** 商品信息中不存在 */
  // existSkuNo?: boolean;
  // /** 未维护店铺规格编码 */
  // supportShopSkuNo?: boolean;
  /** 商品不一致 */
  goodsNotFit?: boolean;
  /** 指定物流 */
  logisticsId?: string;
  /** 转异常 */
  exceptionId?: string | number;
  exceptionName?: string;
  /** 添加标签 */
  preprocessAddTagList?: { tagId: string; tagName?: string }[];
  /**店铺商品id */
  shopSkuList?: { shopSkuId?: string }[];
  /**收货省 */
  receiveProvinceList?: CommonAddressDTO[];
  /**收货市 */
  receiveCityList?: CommonAddressDTO[];
  /**收货区 */
  receiveAreaList?: CommonAddressDTO[];
  /**详细地址 */
  receiveDetailAddressList?: CommonAddressDTO[];
  // ===========智能审核==========
  /** 仓库 */
  warehouseId?: string;
  /** 仓库多选 */
  warehouseIds?: { label?: string; value: string }[];
  /** 卖家备注 */
  noteType?: number;
  /** 买家留言 */
  remarkType?: number;
  /** 排除规格编码 */
  skuExcludeList?: { skuNo: string; skuId?: string }[];
  // ==========合并规则===========
  /** 已合并的订单允许继续合并 */
  continueMerge?: boolean;
  /** 已拆分的订单允许继续合并 */
  splitContinueMerge?: boolean;
  /** 物流公司和物流单号不同时允许合并 */
  canMergeDifferentLogisticsCompanyWaybill?: boolean;
  /** 发货中的订单允许合并 */
  canMergeShipping?: boolean;
  /** 换货订单和补发订单允许合并 */
  canMergeChangeReissue?: boolean;
  /** 限制重量 */
  mergeWeight?: boolean;
  /** 允许合并异常 */
  exceptionIncludeList?: {
    orderExceptionId: string;
    orderExceptionName?: string;
  }[];
  // ============拆分策略==============
  /** 拆分类型 */
  splitType?: number;
  /** 拆分出来的子订单重量 */
  splitWeight?: number | string;
  /** 拆单范围 */
  splitRange?: number;
  /** 排除已拆分的订单 */
  excludeSplit?: boolean;
  /** 排除已合并的订单 */
  excludeMerge?: boolean;
  // ===========智能快递==========
  /** 仓库-多选 */
  warehouseList?: WarehouseListDTO[];
  /** 供应商-多选 */
  merchantList?: { merchantId: string }[];
  /** 快递可到地 */
  reachableAreaList?: StrategyReachableAreaDTO[];
  /** 禁发地址 */
  prohibitShippingAddressList?: {
    prohibitShippingAddress: string;
  }[];
  // ===========赠品策略==========
  /** 促销商品范围 */
  goodsType?: number;
  /** 指定店铺商品ID */
  shopSpuList?: { shopSpuId: string }[];
  /** 赠品阶梯 */
  ladderList?: StrategyGiftLadderDTO[];
  // ===========智能分仓策略==========
  /** 平台类型 */
  platformTypeList?: { platformTypeId: number; platformTypeName?: string }[];
  /**1-普通智能分仓、2-按库存分配 */
  intelligenceWarehouseType?: number;
};

export type OmsOrderStrategySelectOptionsParams = {
  currentPage: number;
  pageSize: number;
  enable?: boolean;
  strategyType?: number;
};

export type OmsOrderStrategySelectOptionsDTO = {
  id: string;
  strategyName: string;
  strategyType: number;
  /**1:按选中订单、2：按当前查询条件 */
  splitRange: number;
  splitRangeName: string;
};

export type WarehouseListDTO = {
  warehouseId: string;
  warehouseName?: string;
  /**优先级 */
  warehouseOrder?: number;
  orderStrategyAddressDetailVOList?: {
    /**地址类型 */
    addressType: number;
    /**末级地址名称 */
    lastAddressName: string;
    /**末级地址id */
    lastAddressId: string;
    /**额外信息 */
    extInfo: string;
  }[];
};
