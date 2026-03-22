export type InventoryInfoQuerySkuCostAmountParams = {
  skuIdList?: string[];
  warehouseId?: string;
  tenantId?: number;
};

export type SkuCostAmountVO = {
  skuId?: string;
  costAmount?: string;
  warehouseId?: string;
};

export type RequestExpiredModifyDate = {
  /** 单据id */
  idList: string[];
  /** 到期时间 */
  settlementTime?: string;
};
