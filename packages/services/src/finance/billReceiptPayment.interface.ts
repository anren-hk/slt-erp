/**
 * 单据收付款统计 - 接口类型定义
 */

/** 单据收付款统计查询参数 */
export interface BillReceiptPaymentStatisticsPageParams {
  billDateRange?: string[];
  /** 单据日期开始 */
  startTime?: string;
  /** 单据日期结束 */
  endTime?: string;
  /** 客户ID列表 */
  customerIdList?: string[];
  /** 供应商ID列表 */
  supplierIdList?: string[];
  /** 店铺ID列表 */
  shopIdList?: string[];
  /** 单据编号列表 */
  billNoList?: string[];
  /** 内部订单号类型 */
  orderNoType?: string;
  /** 内部订单号列表 */
  orderNoList?: string[];
  /** 结算单号 */
  settlementNo?: string;
  /** 结算状态列表 */
  settlementStatusList?: string[];
  /** 单据类型列表 */
  billTypeList?: string[];
  /** 业务类型列表 */
  businessTypeList?: string[];
  /** 业务员ID列表 */
  salesmanIdList?: string[];
  /** 单据备注 */
  billRemark?: string;
  /** 页码 */
  pageNum?: number;
  /** 页大小 */
  pageSize?: number;
  businessTypes?: string[];
  billTypes?: string[];
}

export enum BillReceiptPaymentStatisticsAmountType {
  收款 = 1,
  付款 = 2,
}

/** 单据收付款统计数据项 */
export interface BillReceiptPaymentStatisticsDTO {
  /** 主键ID */
  id: string;
  /** 单据日期 */
  billDate: string;
  /** 单据编号 */
  billNo: string;
  /** 单据类型 */
  billType: string;
  /** 业务类型 */
  businessType: string;
  /** 客户名称 */
  customerName?: string;
  /** 供应商名称 */
  supplierName?: string;
  /** 店铺名称 */
  shopName?: string;
  /** 原始订单号 */
  originalOrderNo?: string;
  /** 内部订单号 */
  internalOrderNo?: string;
  /** 关联售后订单号 */
  afterSaleOrderNo?: string;
  /** 结算单号 */
  settlementNo?: string;
  /** 单据金额 */
  billAmount: number;
  /** 已结算金额 */
  settledAmount: number;
  /** 待结算金额 */
  unsettledAmount: number;
  /** 结算状态 */
  settlementStatus: string;
  /** 业务员 */
  salesman?: string;
  /** 部门 */
  department?: string;
  /** 单据备注 */
  billRemark?: string;
  /**类型 */
  amountType?: BillReceiptPaymentStatisticsAmountType;
}

/** 结算详情查询参数 */
export interface SettlementDetailPageParams {
  /** 单据id */
  id?: string;
  /** 页码 */
  pageNum?: number;
  /** 页大小 */
  pageSize?: number;
}

/** 结算详情数据项 */
export interface SettlementDetailDTO {
  /** 主键ID */
  id: string;
  /** 单据日期 */
  billDate: string;
  /** 单据编号 */
  billNo: string;
  /** 单据类型 */
  billType: string;
  /** 本次结算金额 */
  settlementAmount: number;
  /** 业务员 */
  salesman?: string;
  /** 部门 */
  department?: string;
  /** 单据备注 */
  billRemark?: string;
}
