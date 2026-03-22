import type { IOption } from '@slt/base-ui';

export interface CloudWarehouseDockingDTO {
  id: string;
  /** 仓库id */
  warehouseId?: string;
  /** 仓库名称 */
  warehouseName?: string;
  /** 货主名称 */
  ownerName?: string;
  /** 货主编码 */
  ownerNo?: string;
  /** 仓库编码 */
  dockingWarehouseNo?: string;
  /** 系统名称 */
  appKeyConfigName?: string;
  /** 是否启用 */
  enable?: boolean;
  /** 仓库调用结果 */
  success?: boolean;
}
export interface AfterSaleOrderSummary {
  /**
   * 收货即将超时
   */
  nearTimeoutDelivery?: number;
  /**
   * 待云仓收货
   */
  waitReceive?: number;
}

export interface OrderSummary {
  /**
   * 发货即将超时-当前仓库待审核、异常、发货中的订单数
   */
  nearTimeoutDelivery?: number;
  /**
   * 待审核推送/接单成功 -当前仓库所有待审核、异常的订单数
   */
  pendingApprove?: number;
  /**
   * 已推送 -当前仓库审核时间在选定日期范围内的订单数
   */
  pushed?: number;
  /**
   * 已发货 -当前仓库发货时间在选定日期范围内的已发货订单数
   */
  shipped?: number;
  /**
   * 待发货 -当前仓库发货中的订单数，不限时间
   */
  shipping?: number;
}

export interface QimenRecordSummary {
  /**
   * 售后推单失败
   */
  afterSalesPushFailure?: number;
  /**
   * 售后收货失败
   */
  afterSalesReceiveFailure?: number;
  /**
   * 取消失败
   */
  cancelFailure?: number;
  /**
   * 订单推单失败
   */
  orderPushFailure?: number;
  /**
   * 发货失败
   */
  shippedFail?: number;
}

export interface CloudWarehouseDockingSummaryDTO {
  afterSaleOrderSummary?: AfterSaleOrderSummary;
  orderSummary?: OrderSummary;
  qimenRecordSummary?: QimenRecordSummary;
}

export type CloudWarehouseApplyOwnerParams = {
  /** 仓库id */
  warehouseId?: string;
  /** 系统仓库名称 */
  warehouseName?: string;
  /** 配置id */
  appKeyConfigId?: string;
  /** 配置类型 */
  appKeyConfigType?: string;
  /** 对接类型 */
  dockingType?: string;
};

export type CloudWarehouseDockingSaveCloudWarehouseParams = {
  id?: string;
  dockingType?: string;
  warehouseId?: string;
  warehouseName?: string;
  appKeyConfigId?: string;
  appKeyConfigType?: string;
  ownerNo?: string;
  warehouseNo?: string;
  enable?: boolean;
  cpWarehouse?: IOption;
  cpWarehouseId?: string;
  cpWarehouseName?: string;
  dockingConfig?: {
    isUseFixedShopName?: {
      switch?: boolean;
      shopNameType?: number;
      userDefinedShopName?: string;
    };
  };
  bindingType: number;
  bindingMerchantBaseInfoId: string;
  dockingExt?: {
    /**根据商品默认供应商重算订单供应商 */
    reassignSupplierBySkuDefaultSupplier?: boolean;
  };
};

export type CloudWarehouseDockingSaveOwnerParams = {
  id?: string;
  ownerName?: string;
  dockingType?: string;
  warehouseId?: string;
  warehouseName?: string;
  appKeyConfigId?: string;
  appKeyConfigType?: string;
  ownerNo?: string;
  warehouseNo?: string;
  enable?: boolean;
  dockingConfig?: {
    submitOrderCheck?: {
      skuNotExist?: boolean;
      underStock?: boolean;
      afterSaleLackLogistics?: boolean;
    };
  };
  bindingType: number;
  bindingMerchantBaseInfoId: string;
};

export type CloudWarehouseDockingSaveOwnerClaimSubmitParams = {
  appKeyConfigType?: string;
  appKeyConfigId?: string;
  appKeyConfigName?: string;
  appKeyConfigAppKey?: string;
  ownerNo?: string;
  warehouseId?: string;
  warehouseName?: string;
  warehouseNo?: string;
  sellerName?: string;
};

export interface CloudWarehouseDockingConfigDTO {
  id: string;
  ownerName?: string;
  warehouseName?: string;
  warehouseId?: string;
  dockingType?: string;
  appKeyConfigName?: string;
  appKeyConfigId?: string;
  ownerNo?: string;
  dockingWarehouseNo?: string;
  enable?: boolean;
  cpWarehouseId?: string;
  cpWarehouseName?: string;
  dockingConfig?: {
    submitOrderCheck?: {
      skuNotExist?: boolean;
      underStock?: boolean;
      afterSaleLackLogistics?: boolean;
    };
    isUseFixedShopName?: {
      switch?: boolean;
      shopNameType?: number;
      userDefinedShopName?: string;
    };
  };
  bindingType: number;
  bindingMerchantBaseInfoId?: string;
  bindingMerchantBaseInfoName?: string;
  dockingExt?: {
    /**根据商品默认供应商重算订单供应商 */
    reassignSupplierBySkuDefaultSupplier?: boolean;
  };
}

export interface CloudWarehouseMappingLogisticsDetailDTO {
  id: string;
  cloudWarehouseId?: string;
  warehouseName?: string;
  userLogisticsId?: string;
  userLogisticsName?: string;
  cloudWarehouseLogisticsNo?: string;
}

export interface CloudWarehouseMappingProductDetailDTO {
  id: string;
  cloudWarehouseId?: string;
  skuNo?: string;
  cloudWarehouseSkuNo?: string;
  skuId?: string;
}

export interface CloudWarehouseDockingCreateCloudWarehouseOwnerNoDTO {
  /**货主编码 */
  ownerNo?: string;
  /**仓库编码 */
  warehouseNo?: string;
}

export interface CloudWarehouseDockingOwnerSelectInputDTO {
  /**货主名称 */
  key: string;
  /**货主配置id */
  value: string;
}

export type CloudWarehouseDockingListParams = {
  appKeyConfigType: string;
  /**是否启用 */
  enable?: boolean;
};

export type CloudWarehouseMappingProductBatchConfirmAsyncParams = {
  /**商品id */
  spuIdList?: string[];
  /**商品规格id */
  skuIdList?: string[];
  cloudWarehouseIdList: string[];
};
