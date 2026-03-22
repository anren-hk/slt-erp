export type LoanDetailModalProps = {
  /** 是否为借款订单查看详情
   * @default false
   */
  isLoanOrder?: boolean;
  /** 查询还款详情id */
  detailId: string;
  /** 待还款账单id */
  repaymentBillId?: string;
  /** 刷新列表 */
  onReload?: () => void;
};
