/** 分销设置，数据获取响应字段 */
export type BasicDistributionSettingResponse = {
  id: string;
  /** 是否允许供应商拆分我的订单 */
  canSupplierSplitMyOrder: boolean;
  /** 推送订单给供应商时，将店铺名称加密显示为***** */
  isShopnameDesensitization: boolean;
  /** 推送订单给供应商时，将买家昵称加密显示为***** */
  isBuyerNicknameDesensitization: boolean;
  /** 优先自己发货 */
  isSelfDelivery: boolean;
  /** 自动按供应商拆分订单 */
  isSplitOrdersBySupplier: boolean;
  /** 租户id */
  tenantId?: string;
  /** 创建人id */
  createUserId?: string;
  /** 最后更新人id */
  modifiedUserId?: string;
  /** 创建时间 */
  gmtCreate?: string;
  /** 更新时间 */
  gmtModified?: string;
};

/** 分销设置，数据更新请求字段 */
export type BasicDistributionSettingUpdateRequest =
  BasicDistributionSettingResponse;

/** 供销设置，数据获取响应字段 */
export type BasicSupplySettingResponse = {
  id: string;
  /** 允许客户指定快递 */
  isDistributorSpecifyDelivery: boolean;
  /** 允许客户推送库存不足的订单 */
  isDistributorPushLowStock: boolean;
  /** 允许未设置分销价格的商品下单 */
  isAllowDistributorOrderWithoutPrice: boolean;
  /** 允许未设置分销价格的商品下单 */
  canBuyWithoutDistributionPrice: boolean;
  /** 未合作/不可售客户的价格展示
   * 0-展示基础分销价(默认值),
   * 1-展示标准售价,
   * 2-隐藏价格,显示为合作后查看 */
  uncooperativeUnavailablePriceType: 0 | 1 | 2;
  /** 租户id */
  tenantId?: string;
  /** 创建人id */
  createUserId?: string;
  /** 最后更新人id */
  modifiedUserId?: string;
  /** 创建时间 */
  gmtCreate?: string;
  /** 更新时间 */
  gmtModified?: string;
  /**允许分销商推送禁售平台订单 */
  distributorPushSaleProhibitedOrder?: boolean;
};

/** 供销设置，数据更新请求字段 */
export type BasicSupplySettingUpdateRequest = BasicSupplySettingResponse;

/** 库存设置，数据更新请求字段 */
export type BasicInventorySettingUpdateRequest = {
  /** 是否允许负库存 */
  allowNegative: boolean;
  /** 是否允许未付款订单占用可销库存 */
  allowStockNoPay: boolean;
  /** 允许调拨超额入库*/
  allowExcessStorage: boolean;
};
/** 库存设置，数据获取响应字段 */
export type BasicInventorySettingResponse = BasicInventorySettingUpdateRequest;

/** ---------------------------------采购设置----------------------------------------- */
/** 采购设置，数据更新请求字段 */
export type PurchaseConfigSaveParams = {
  /** 是否允许超额入库 */
  allowExcessStorage: boolean;
  /** 印刷协同 */
  printCoordination: boolean;
};
/** 采购设置，数据获取响应字段 */
export type PurchaseConfigQueryResponse = PurchaseConfigSaveParams;

/** ---------------------------------调拨设置----------------------------------------- */
/** 调拨设置，数据更新请求字段 */
export type TransferConfigSaveParams = {
  /** 是否允许超额入库 */
  allowExcessStorage: boolean;
};
/** 调拨设置，数据获取响应字段 */
export type TransferConfigQueryResponse = TransferConfigSaveParams;

/** ---------------------------------发货设置----------------------------------------- */
/** 发货设置，数据更新请求字段 */
export type DeliverConfigUpdateParams = {
  /**
   * id
   */
  id?: number;
  /**
   * 验货前自动发货
   */
  autoShipAfterInspect?: boolean;
  /**
   * 按重量百分比校验
   */
  byPercentage?: number;
  /**
   * 按重量误差校验
   */
  byWeight?: number;
  /**
   * 校验方式
   * 1-按重量误差校验，2-按重量百分比校验
   */
  checkType?: number;
  /**
   * 发货前必须验货
   */
  mustInspectBeforeShip?: boolean;
  /**
   * 称重校验设置
   */
  weightCheck?: boolean;
};
/** 发货设置，数据获取响应字段 */
export type DeliverConfigSelectResponse = DeliverConfigUpdateParams;
