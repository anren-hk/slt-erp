import type { StrOption } from '@slt/base-ui';
import type { RequestSaleReportNetProfitAmountHeaderData } from '@slt/services';

/** 表头统计数据 */
export type SalesStatisticsHeaderData = {
  /** 合计销售数量 */
  summarySaleQty: number;
  /** 合计销售收入 */
  saleReceiveAmount: number;
  /** 合计销售成本 */
  summarySaleTotalCost: number;
  /** 合计费用分摊 */
  summaryShareTotalAmount: number;
  /** 合计销售毛利 */
  netProfitAmount: number;
  /** 合计运费收入 */
  freightAmount: number;
  /** 合计运费成本 */
  freightCostAmount: number;
};

/** 统计维度类型 */
export enum SalesStatisticsDimensionType {
  '商品' = 1,
  '客户' = 2,
  '店铺' = 3,
  '单据' = 4,
}

export enum IsBomOption {
  '全部' = 2,
  '仅普通商品' = 0,
  '仅组合品' = 1,
}

export enum BomStatisticsTypeOptions {
  '按组合品统计' = 1,
  '拆分为子商品统计' = 2,
}

export type SearchDataType = Omit<
  RequestSaleReportNetProfitAmountHeaderData,
  'skuIdList'
> & {
  skuIdList?: StrOption[];
};
