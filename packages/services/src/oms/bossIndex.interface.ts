export type OmsIndexSummaryOrderHistoryDataSummaryParams = {
  dateType?: number;
  tenantId?: string | number;
};
export type OmsIndexSummaryOrderHistoryDataSummaryDTO = {
  id: number;
  /** 0-今天,1-昨天,2-最近7天,3-最近1月 */
  dateType?: number;
  /** 已发货数量 */
  deliveryCount?: number;
  /** 创建时间 */
  gmtCreate?: string;
  /** 订单数量 */
  orderCount?: number;
  /** 1-自营订单,2-分销订单,3-代销订单,4-供货订单,5-合计订单 */
  orderType?: number;
  /** 销售金额 */
  saleAmount?: number;
  /** 报表统计日期 */
  summaryDate?: string;
};
