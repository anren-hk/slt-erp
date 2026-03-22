import type { StrOption } from '@slt/base-ui';

/** 表头统计数据 */
export type PurchaseStatisticsHeaderData = {
  /** 商品采购总数 */
  totalPurchaseCount?: number;
  /** 采购总金额 */
  totalAmount?: number;
  /** 采购单总数 */
  billCount?: number;
};

/** 统计维度类型 */
export enum PurchaseStatisticsDimensionType {
  '规格' = 1,
  '供应商' = 2,
  '仓库' = 3,
  '单据' = 4,
  '单据+规格维度' = 5,
}

export type RequestPurchaseHeaderStatisticsFormData = {
  inquiryTimeRange?: [Date, Date];
  /** 商品skuId */
  skuIds?: StrOption[];
  /** 仓库id */
  warehouseId?: StrOption;
  /** 供应商id */
  supplierId?: StrOption;
  /** 统计类型 */
  reportType?: number;
};

export enum GoodsQueryType {
  '按组合品统计' = 1,
  '拆分为子商品统计' = 2,
}
