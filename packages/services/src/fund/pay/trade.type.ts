export type PayTradeOrderListPageParams = {
  /** 交易订单ID */
  tradeOrderIds?: string[];
  /** 创建时间开始 */
  createStartTime?: string;
  /** 创建时间结束 */
  createEndTime?: string;
  /** 交易订单号 */
  tradeOrderNo?: string;
  /** 交易类型 */
  tradeType?: number;
  /** 交易单状态 */
  tradeStatus?: number;
  /** 付款方 */
  outUserId?: number;
  /** 收款方 */
  inUserId?: number;
  /** 交易备注 */
  remark?: string;
  /** 外部业务订单号 */
  outTradeNo?: string;
  /** 交易方用户id */
  tradeUserIds?: string[];
  /** 收支金额-开始 */
  amountStart?: number;
  /** 收支金额-结束 */
  amountEnd?: number;
  /** 资金流向，1：流入，2：流出 */
  fundFlow?: number;
};

export type PayTradeOrderListPageDTO = {
  id: string;
  traceId?: string;
  /** 创建时间 */
  gmtCreate?: string;
  /** 修改时间 */
  gmtModified?: string;
  /** 交易订单号 */
  tradeOrderNo?: string;
  /** 付款会员id */
  outUserId?: number;
  /** 收款会员id */
  inUserId?: number;
  /** 商品名字 */
  goodsName?: string;
  /** 订单金额 需要带上+ - 正负号 看需不需要根据用户判断 */
  amount?: string;
  /** 交易类型 */
  tradeType?: number;
  /** 交易类型名称 */
  tradeTypeName?: string;
  /** 交易单状态 */
  tradeStatus?: number;
  /** 交易单状态名称 */
  tradeStatusName?: string;
  /** 交易结束时间 */
  tradeFinishTime?: string;
  /** 交易备注 */
  remark?: string;
  /** 交易方 */
  tradeUserName?: string;
  /** 入金方 */
  inUserName?: string;
  /** 出金方 */
  outUserName?: string;
  /**  */
  bizName?: string;
  /**  */
  payWayName?: string;
  /** 资金流向 根据当前租户判断 如果等于inUserId 收入 如果等于outUserId 支出 */
  fundFlow?: number;
  /** 含服务费 */
  actualChargeAmount?: string;
  /** 退款 */
  actualRefundAmount?: string;
};
