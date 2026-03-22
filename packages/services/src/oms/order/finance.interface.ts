export type OrderFinanceStatisticsPageParams = {
  /**查询维度 */
  groupFieldList?: number[];
  /**内部订单号 */
  saleOrderIdList?: string[];
  /**线上交易单号 */
  extOriginalIdList?: string[];
  /**原始订单号 */
  sourceExtOriginalIdList?: string[];
  logisticsNoFlag?: string;
  /**物流单号 */
  logisticsNoList?: string[];
  /**订单状态 */
  orderStatusList?: string[];
  /**仓库 */
  warehouseIdList?: string[];
  /**店铺 */
  shopIdList?: string[];
  /**供应商 */
  supplierIdList?: string[];
  /**客户 */
  distributorIdList?: string[];
  /**物流公司 */
  logisticsIdList?: string[];
  /**商品名称 */
  goodsName?: string;
  //业务类型
  businessTypeList?: string[];
  /**订单来源 */
  srcChannelList?: string[];
  /**线上交易状态 */
  mallOrderStatusList?: string[];
  /**组合商品拆分展示 */
  displayType?: number;
  /**拆分订单 */
  splitFlag?: number;
  /**合并订单 */
  mergeFlag?: number;
};
export type OrderFinanceStatisticsPageDTO = {
  /**
   * 净订单金额
   */
  actualAmount?: number;
  /**
   * 实际退货金额
   */
  actualRefundAmount?: number;
  /**
   * 实际退货数量
   */
  actualRefundNum?: number;
  /**
   * 净商品量
   */
  actualSaleGoodsPackageNum?: number;
  /**
   * 净订单数
   */
  actualSaleOrderNum?: number;
  /**
   * 售后商品数量
   */
  afterSaleGoodsPackageNum?: number;
  /**
   * 售后订单数
   */
  afterSaleOrderNum?: number;
  /**
   * 订单金额
   */
  amount?: number;
  /**
   * 订单成本
   */
  costAmount?: number;
  /**
   * 日
   */
  day?: string;
  /**
   * 发货金额
   */
  deliveryAmount?: number;
  /**
   * 实际发货成本
   */
  deliveryCostAmount?: number;
  /**
   * 实发商品数量
   */
  deliveryGoodsPackageNum?: number;
  /**
   * 实发单量
   */
  deliverySaleOrderNum?: number;
  /**
   * 优惠金额
   */
  discountAmount?: number;
  /**
   * 系统商品编码
   */
  goodsCode?: string;
  /**
   * 系统商品名称
   */
  goodsName?: string;
  /**
   * 月
   */
  month?: string;
  platformTypeName?: string;
  /**
   * 运费收入
   */
  postAmount?: number;
  /**
   * 毛利
   */
  profitAmount?: number;
  /**
   * 已申请的代发售后单数量
   */
  proxyAfterSaleOrderNum?: number;
  /**
   * 代发订单金额
   */
  proxyAmount?: number;
  /**
   * 代发成本（预估）
   */
  proxyCostAmount?: number;
  /**
   * 代发商品数量
   */
  proxyGoodsPackageNum?: number;
  /**
   * 代发订单量
   */
  proxyOrderNum?: number;
  /**
   * 售后退货金额
   */
  refundAmount?: number;
  /**
   * 销售商品数量
   */
  saleGoodsPackageNum?: number;
  /**
   * 销售订单数
   */
  saleOrderNum?: number;
  /**
   * 已申请的自发售后单数量
   */
  selfAfterSaleOrderNum?: number;
  /**
   * 自发订单金额
   */
  selfAmount?: number;
  /**
   * 自发成本（预估）
   */
  selfCostAmount?: number;
  /**
   * 自发商品数量
   */
  selfGoodsPackageNum?: number;
  /**
   * 自发订单量
   */
  selfOrderNum?: number;
  shopName?: string;
  /**
   * 系统sku编码
   */
  skuCode?: string;
  /**
   * 系统sku名称
   */
  skuName?: string;
  /**
   * 运费成本
   */
  userPostAmount?: number;
  warehouseName?: string;
  [property: string]: any;
};

export type OrderFinanceStatisticsTotalDTO = {
  /**
   * 净订单金额
   */
  actualAmount?: number;
  /**
   * 实际退货金额
   */
  actualRefundAmount?: number;
  /**
   * 实际退货数量
   */
  actualRefundNum?: number;
  /**
   * 净商品量
   */
  actualSaleGoodsPackageNum?: number;
  /**
   * 净订单数
   */
  actualSaleOrderNum?: number;
  /**
   * 售后商品数量
   */
  afterSaleGoodsPackageNum?: number;
  /**
   * 售后订单数
   */
  afterSaleOrderNum?: number;
  /**
   * 订单金额
   */
  amount?: number;
  /**
   * 订单成本
   */
  costAmount?: number;
  /**
   * 日
   */
  day?: string;
  /**
   * 发货金额
   */
  deliveryAmount?: number;
  /**
   * 实际发货成本
   */
  deliveryCostAmount?: number;
  /**
   * 实发商品数量
   */
  deliveryGoodsPackageNum?: number;
  /**
   * 实发单量
   */
  deliverySaleOrderNum?: number;
  /**
   * 优惠金额
   */
  discountAmount?: number;
  /**
   * 系统商品编码
   */
  goodsCode?: string;
  /**
   * 系统商品名称
   */
  goodsName?: string;
  /**
   * 月
   */
  month?: string;
  platformTypeName?: string;
  /**
   * 运费收入
   */
  postAmount?: number;
  /**
   * 毛利
   */
  profitAmount?: number;
  /**
   * 已申请的代发售后单数量
   */
  proxyAfterSaleOrderNum?: number;
  /**
   * 代发订单金额
   */
  proxyAmount?: number;
  /**
   * 代发成本（预估）
   */
  proxyCostAmount?: number;
  /**
   * 代发商品数量
   */
  proxyGoodsPackageNum?: number;
  /**
   * 代发订单量
   */
  proxyOrderNum?: number;
  /**
   * 售后退货金额
   */
  refundAmount?: number;
  /**
   * 销售商品数量
   */
  saleGoodsPackageNum?: number;
  /**
   * 销售订单数
   */
  saleOrderNum?: number;
  /**
   * 已申请的自发售后单数量
   */
  selfAfterSaleOrderNum?: number;
  /**
   * 自发订单金额
   */
  selfAmount?: number;
  /**
   * 自发成本（预估）
   */
  selfCostAmount?: number;
  /**
   * 自发商品数量
   */
  selfGoodsPackageNum?: number;
  /**
   * 自发订单量
   */
  selfOrderNum?: number;
  shopName?: string;
  /**
   * 系统sku编码
   */
  skuCode?: string;
  /**
   * 系统sku名称
   */
  skuName?: string;
  /**
   * 运费成本
   */
  userPostAmount?: number;
  warehouseName?: string;
  [property: string]: any;
};

export type OrderFinanceStatisticsHeadTotalDTO = {
  /**销售订单数 */
  saleOrderNum?: number;
  /**订单金额 */
  amount?: number;
  /**实发订单数 */
  deliverySaleOrderNum?: number;
  /**实发订单金额 */
  deliveryAmount?: number;
};
