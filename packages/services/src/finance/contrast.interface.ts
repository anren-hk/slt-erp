export type FinanceContrastTenantReceiptCountDTO = {
  /** 未结算收付款金额的收付款单数量 */
  waitSettleCount?: number;
  /** 单据编号 */
  billNoList?: string[];
};

export interface FailGenBillVO {
  /** 销售退货单数量 */
  returnCount?: number;
  /** 售后订单号 */
  afterSaleOrderIdList?: string[];
  /** 销售出库单数量 */
  outCount?: number;
  /** 订单号 */
  saleOrderIdList?: string[];
}
