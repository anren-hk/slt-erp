export enum AfterSaleStrategyType {
  /** 未更新自动同意退款 */
  AUTO_REFUND_NO_UPDATE = 'AUTO_REFUND_NO_UPDATE',
  /** 自动同意退货 */
  AUTO_RETURN = 'AUTO_RETURN',
  /** 自动同意换货 */
  AUTO_EXCHANGE = 'AUTO_EXCHANGE',
  /** 退货入仓自动同意退款 */
  AUTO_REFUND_AFTER_RETURN = 'AUTO_REFUND_AFTER_RETURN',
  /** 自动发送快递商 */
  AUTO_SEND_EXPRESS = 'AUTO_SEND_EXPRESS',
}

export const STRATEGY_OPTIONS = [
  {
    id: AfterSaleStrategyType.AUTO_REFUND_NO_UPDATE,
    title: '未更新自动同意退款',
    description: '订单发货到客户未更新状态，满足策略条件自动同意退款',
  },
  {
    id: AfterSaleStrategyType.AUTO_RETURN,
    title: '自动同意退货',
    description: '订单达到策略条件申请退货退款，满足策略条件自动同意退货',
  },
  {
    id: AfterSaleStrategyType.AUTO_EXCHANGE,
    title: '自动同意换货',
    description: '订单达到策略条件申请换货，满足策略条件自动同意换货',
  },
  {
    id: AfterSaleStrategyType.AUTO_REFUND_AFTER_RETURN,
    title: '退货入仓自动同意退款',
    description:
      '订单达到策略条件申请退货并且已经完成入仓操作，满足策略条件自动同意退款',
  },
  {
    id: AfterSaleStrategyType.AUTO_SEND_EXPRESS,
    title: '自动发送快递商',
    description: '订单达到策略条件申请退货退款，满足策略条件自动同意退货',
  },
] as const;
