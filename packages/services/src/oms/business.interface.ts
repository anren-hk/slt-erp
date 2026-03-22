export type OrderLayoutInfoDTO = {
  /**订单处理-页面布局 1:左上下结构、2:左右结构 */
  saleOrderDisplayType?: number;
  /**订单处理-商品展示方式 1:商品图片、2:商品图片+规格编码、3:规格编码 */
  saleOrderGoodsDisplayType?: number;
};

export type BusinessConfigGetDTO = {
  mallOrderTransfer: number;
  /**订单审核-自动审核 */
  saleOrderAutoConfirm: number;
  /**订单审核-手动反审核后不再触发自动审核 */
  antiConfirmNoAutoConfirm?: number;
  /**开启按库存智能分仓 */
  inventoryIntelligenceWarehouseEnable?: number;
  interceptLosses: number;
  interceptLossesAmount: string;
  /**已发货、交易成功和交易关闭订单不自动转单 */
  mallOrderFinishNotTransfer?: number;
  /**按公式换商品数据 */
  formulaChangeGoods?: string;
} & OrderLayoutInfoDTO;

export type BusinessConfigUpdateParams = {
  group: number;
  mallOrderTransfer?: number;
  /**订单审核-自动审核 */
  saleOrderAutoConfirm?: number;
  /**订单审核-手动反审核后不再触发自动审核 */
  antiConfirmNoAutoConfirm?: number;
  /**开启按库存智能分仓 */
  inventoryIntelligenceWarehouseEnable?: number;
  /**订单配置-开启亏损订单拦截 */
  interceptLosses?: number;
  /**订单配置-亏损金额 */
  interceptLossesAmount?: number | string;
  /**已发货、交易成功和交易关闭订单不自动转单 */
  mallOrderFinishNotTransfer?: number;
  /**按公式换商品数据 */
  formulaChangeGoods?: string;
} & OrderLayoutInfoDTO;

export type OmsBusinessConfigTenantGetDTO = {
  /** 开启/关闭设置 */
  commissionDrawEnable?: number;
  /** 抽佣业务类型 */
  commissionDrawBizType?: string;
  /** 分销抽佣扣点 */
  commissionDrawDisPoints?: string;
  /** 自营抽佣扣点 */
  commissionDrawSelfPoints?: string;
  /** 供销抽佣扣点 */
  commissionDrawSupplierPoints?: string;
};

/** 指定租户更新配置 */
export type OmsBusinessConfigBatchUpdateParams = {
  /** 固定值5 */
  group: number;
  /** 租户id */
  tenantId: string;
  /** 开启/关闭设置 0-关闭 1-启用 */
  commissionDrawEnable: number;
  /** 抽佣业务类型 1-供销业务 2-分销业务 3-自营业务 */
  commissionDrawBizType?: string;
  /** 供销抽佣扣点 */
  commissionDrawSupplierPoints?: number;
  /** 分销抽佣扣点 */
  commissionDrawDisPoints?: number;
  /** 自营抽佣扣点 */
  commissionDrawSelfPoints?: number;
};
