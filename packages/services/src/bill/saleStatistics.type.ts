import type { BillBusinessType, DistributionTypeEnum } from '@slt/utils';

/** 销售统计列表公共字段 */
type SaleStatisticsCommon = {
  /**
   * 单据日期
   */
  billDateTime?: string;
  /**
   * 销售成本
   */
  billCostAmount?: number;
  /**
   * 单据编号
   */
  billNo?: string;
  /**
   * 单据类型
   */
  billType?: string;
  /**
   * 单据类型名称
   */
  billTypeName?: string;
  /**
   * 业务类型
   */
  businessType?: number;
  /**
   * 业务类型名称
   */
  businessTypeName?: string;
  /**
   * 毛利
   */
  netProfitAmount?: number;
  /**
   * 毛利率
   */
  netProfitRate?: number;
  /**
   * 客户id
   */
  consumerId?: number;
  /**
   * 客户名称
   */
  consumerName?: string;
  /**
   * 部门id
   */
  departmentId?: number;
  /**
   * 部门名称
   */
  departmentName?: string;

  /**
   * 分销类型  1 自有 2分销
   */
  distributionType: DistributionTypeEnum;
  /**
   * 商品编码
   */
  goodsCode: string;
  /**
   * 商品id
   */
  goodsId?: number;
  /**
   * 商品名称
   */
  goodsName?: string;
  /**
   * 主键id
   */
  id?: number;
  /**
   * 是否是套餐
   */
  isBom?: boolean;
  /**
   * 父级明细id，套餐时才存在该值
   */
  parentDetailId?: number;
  /**
   * 平台名称
   */
  platformName?: string;
  /**
   * 平台类型
   */
  platformType?: number;
  /**
   * 销售员（业务员）id
   */
  salesManId?: number;
  /**
   * 销售员（业务员）名称
   */
  salesManName?: string;
  /**
   * 门店id
   */
  shopId?: number;
  /**
   * 店铺名称
   */
  shopName?: string;
  /**
   * 规格编码
   */
  skuCode?: string;
  /**
   * 规格id
   */
  skuId?: number;
  /**
   * 规格名称
   */
  skuName?: string;
  /**
   * 仓库id
   */
  warehouseId?: number;
  /**
   * 仓库名称
   */
  warehouseName?: string;
  /**
   * 所有部门id
   */
  wholeDepartmentId?: number[];
  /**
   * 线上交易单号
   */
  resourceOnlineBillNo?: string;
  /**
   * 原始订单号
   */
  resourcePlatformBillNo?: string;
  /**
   * 内部订单号
   */
  resourceSaleOrderNo?: string;
  /**
   * 关联售后订单号
   */
  resourceBillNoList?: string[];
  /**
   * 关联销售退货单号
   */
  saleReturnBillList?: {
    saleReturnBillNo?: string;
    saleReturnBillId?: string;
  }[];
  /**
   * 订单来源
   */
  srcChannel?: number;
  srcChannelDesc?: string;
  /**
   * 定价
   */
  pricingPrice?: number;
};

/** ---------------------销售毛利统计--------------------- */
/** 销售毛利统计-头部统计数据请求参数 */
export type RequestSaleReportNetProfitAmountHeaderData = {
  /**
   * 单据时间-结束时间
   */
  billDateTimeEnd?: string;
  /**
   * 单据时间-开始时间
   */
  billDateTimeStart?: string;
  /**
   * 单据id列表
   */
  billIdList?: number[];
  /**
   * 单据编号
   */
  billNo?: string;
  /**
   * 单据类型
   */
  billTypeList?: string[];
  /**
   * 是否组合品
   */
  bomList?: number[];
  /**
   * 组合统计方式
   */
  bomSummaryType?: number;
  /**
   * 业务类型
   */
  businessTypeList?: BillBusinessType[];
  /**
   * 客户名称-客户id
   */
  consumerIdList?: number[];
  /**
   * 部门id
   */
  departmentIdList?: number[];
  /**
   * 单据/订单编号
   */
  no?: string;
  page?: number;
  pageSize?: number;
  /**
   * 平台类型
   */
  platformTypeList?: number[];
  /**
   * 销售报表类型 1-按商品统计 2-按客户统计 3-按店铺统计 4-按单据统计
   */
  reportType?: number;
  /**
   * 业务员id
   */
  salesManIdList?: number[];
  /**
   * 店铺idList 若单选，传参数组一个元素
   */
  shopIdList?: number[];
  /**
   * 包含商品-商品规格id
   */
  skuIdList?: string[];
  tenantId?: number;
  /**
   * 仓库id
   */
  warehouseIdList?: number[];
  /** 是否开启管税 */
  taxEnable?: boolean;
  /** 物流单号 */
  logisticsNoList?: string[];
};
/** 销售毛利统计-头部统计响应参数 */
export type ResponseSaleReportNetProfitAmountHeaderData = {
  /** 费用分摊 */
  shareAmount?: number;
  /**
   * 销售均价
   */
  averageSalePrice?: number;
  /**
   * 单据成本
   */
  billCostAmount?: number;
  /**
   * 单据日期
   */
  billDateTime?: string;
  /**
   * 单据编号
   */
  billNo?: string;
  /**
   * 单据类型
   */
  billType?: string;
  /**
   * 单据类型名称
   */
  billTypeName?: string;
  /**
   * 业务类型
   */
  businessType?: number;
  /**
   * 业务类型名称
   */
  businessTypeName?: string;
  /**
   * 客户id
   */
  consumerId?: number;
  /**
   * 客户名称
   */
  consumerName?: string;
  /**
   * 部门id
   */
  departmentId?: number;
  /**
   * 部门名称
   */
  departmentName?: string;
  /**
   * 商品编码
   */
  goodsCode?: string;
  /**
   * 商品id
   */
  goodsId?: number;
  /**
   * 商品名称
   */
  goodsName?: string;
  /**
   * 主键id
   */
  id?: number;
  /**
   * 是否是套餐
   */
  isBom?: boolean;
  /**
   * 毛利
   */
  netProfitAmount?: number;
  /**
   * 毛利率
   */
  netProfitRate?: number;
  /**
   * 销售出库金额
   */
  outDiscountTotalAmount?: number;
  /**
   * 销售出库数
   */
  outSaleQty?: number;
  /**
   * 销售成本金额
   */
  outSaleTotalCost?: number;
  /**
   * 父级明细id，套餐时才存在该值
   */
  parentDetailId?: number;
  /**
   * 平台名称
   */
  platformName?: string;
  /**
   * 平台类型
   */
  platformType?: number;
  /**
   * 销售退货金额
   */
  returnDiscountTotalAmount?: number;
  /**
   * 退货率
   */
  returnRate?: number;
  /**
   * 销售退货数
   */
  returnSaleQty?: number;
  /**
   * 销售退回成本
   */
  returnSaleTotalCost?: number;
  /**
   * 销售员（业务员）id
   */
  salesManId?: number;
  /**
   * 销售员（业务员）名称
   */
  salesManName?: string;
  /**
   * 门店id
   */
  shopId?: number;
  /**
   * 店铺名称
   */
  shopName?: string;
  /**
   * 规格编码
   */
  skuCode?: string;
  /**
   * 规格id
   */
  skuId?: number;
  /**
   * 规格名称
   */
  skuName?: string;
  /**
   * 合计销售金额
   */
  summaryDiscountTotalAmount?: number;
  /**
   * 合计销售数量
   */
  summarySaleQty?: number;
  /**
   * 合计销售成本
   */
  summarySaleTotalCost?: number;
  /** 合计费用分摊 */
  summaryShareTotalAmount?: number;
  /**
   * 仓库id
   */
  warehouseId?: number;
  /**
   * 仓库名称
   */
  warehouseName?: string;
  /**
   * 所有部门id
   */
  wholeDepartmentId?: number[];
  /** 销售收入 */
  saleReceiveAmount?: number;
  /** 运费收入 */
  freightAmount?: number;
  /** 运费成本 */
  freightCostAmount?: number;
};
/** 销售毛利统计-请求参数 */
export type RequestSaleReportNetProfitAmountListData =
  RequestSaleReportNetProfitAmountHeaderData;
/** 销售毛利统计-响应参数 */
export type ResponseSaleReportNetProfitAmountListData = SaleStatisticsCommon & {
  /**
   * 销售均价
   */
  averageSalePrice?: number;
  /**
   * 单据id
   */
  billId: string;
  /**
   * 销售出库金额
   */
  outDiscountTotalAmount?: number;
  /**
   * 销售出库数
   */
  outSaleQty?: number;
  /**
   * 销售成本金额
   */
  outSaleTotalCost?: number;
  /**
   * 销售退货金额
   */
  returnDiscountTotalAmount?: number;
  /**
   * 退货率
   */
  returnRate?: number;
  /**
   * 销售退货数
   */
  returnSaleQty?: number;
  /**
   * 销售退回成本
   */
  returnSaleTotalCost?: number;
  /**
   * 合计销售金额
   */
  summaryDiscountTotalAmount?: number;
  /**
   * 合计销售数量
   */
  summarySaleQty?: number;
  /**
   * 合计销售成本
   */
  summarySaleTotalCost?: number;
};

/** ---------------------销售明细统计--------------------- */
/** 销售明细统计-头部数据请求参数 */
export type RequestSaleReportDetailHeaderData =
  RequestSaleReportNetProfitAmountHeaderData;
/** 销售明细统计-头部数据响应参数 */
export type ResponseSaleReportDetailHeaderData = {
  /** 运费收入 */
  freightAmount?: number;
  /** 运费成本 */
  freightCostAmount?: number;
  /** 费用分摊 */
  shareAmount?: number;
  /** 合计费用分摊 */
  shareTotalAmount?: number;
  /** 折后不含税金额 */
  taxDiscountTotalAmount?: number;
  /** 税额 */
  taxAmount?: number;
  /**
   * 销售成本
   */
  billCostAmount?: number;
  /**
   * 单据时间
   */
  billDateTime?: string;
  /**
   * 单据编号
   */
  billNo?: string;
  /**
   * 单据类型
   */
  billType?: string;
  /**
   * 单据类型名称
   */
  billTypeName?: string;
  /**
   * 业务类型
   */
  businessType?: number;
  /**
   * 业务类型名称
   */
  businessTypeName?: string;
  /**
   * 客户id
   */
  consumerId?: number;
  /**
   * 客户名称
   */
  consumerName?: string;
  /**
   * 折前成本
   */
  costAmount?: number;
  /**
   * 部门id
   */
  departmentId?: number;
  /**
   * 部门名称
   */
  departmentName?: string;
  /**
   * 组合品明细
   */
  detailList?: ResponseSaleReportDetailHeaderData[];
  /**
   * 折扣率
   */
  discount?: number;
  /**
   * 优惠分摊金额
   */
  discountAmount?: number;
  /**
   * 折后成本
   */
  discountCostAmount?: number;
  /**
   * 折后总金额
   */
  discountTotalAmount?: number;
  /**
   * 商品编码
   */
  goodsCode?: string;
  /**
   * 商品id
   */
  goodsId?: number;
  /**
   * 商品名称
   */
  goodsName?: string;
  /**
   * 主键id
   */
  id?: number;
  /**
   * 是否是套餐
   */
  isBom?: boolean;
  /**
   * 毛利
   */
  netProfitAmount?: number;
  /**
   * 毛利率
   */
  netProfitRate?: number;
  /**
   * 父级明细id，套餐时才存在该值
   */
  parentDetailId?: number;
  /**
   * 平台名称
   */
  platformName?: string;
  /**
   * 平台类型
   */
  platformType?: number;
  /**
   * 采购单价
   */
  purchaseCostAmount?: number;
  /**
   * 采购总金额
   */
  purchaseTotalAmount?: number;
  /**
   * 销售单价
   */
  saleCost?: number;
  /**
   * 出库数量
   */
  saleQty?: number;
  /**
   * 销售员id
   */
  salesManId?: number;
  /**
   * 销售员名称
   */
  salesManName?: string;
  /**
   * 门店id
   */
  shopId?: number;
  /**
   * 店铺名称
   */
  shopName?: string;
  /**
   * 规格编码
   */
  skuCode?: string;
  /**
   * 规格id
   */
  skuId?: number;
  /**
   * 规格名称
   */
  skuName?: string;
  /**
   * 库存成本
   */
  stockCostAmount?: number;
  /**
   * 库存成本总金额
   */
  stockTotalAmount?: number;
  /**
   * 折前总金额
   */
  totalAmount?: number;
  /**
   * 仓库id
   */
  warehouseId?: number;
  /**
   * 仓库名称
   */
  warehouseName?: string;
  /**
   * 所有部门id
   */
  wholeDepartmentId?: number[];
  /** 销售收入 */
  saleReceiveAmount?: number;
};

/** 销售明细统计-筛选请求参数 */
export type RequestSaleReportDetailListData = RequestSaleReportDetailHeaderData;
/** 销售明细统计-响应参数 */
export type ResponseSaleReportDetailListData = SaleStatisticsCommon & {
  /**
   * 折前成本
   */
  costAmount?: number;
  /**
   * 组合品明细
   */
  detailList?: ResponseSaleReportDetailListData[];
  /**
   * 折扣率
   */
  discount?: number;
  /**
   * 优惠分摊金额
   */
  discountAmount?: number;
  /**
   * 折后成本
   */
  discountCostAmount?: number;
  /**
   * 折后总金额
   */
  discountTotalAmount?: number;
  /**
   * 采购单价
   */
  purchaseCostAmount?: number;
  /**
   * 采购总金额
   */
  purchaseTotalAmount?: number;
  /**
   * 销售单价
   */
  saleCost?: number;
  /**
   * 出库数量
   */
  saleQty?: number;
  /**
   * 库存成本
   */
  stockCostAmount?: number;
  /**
   * 库存成本总金额
   */
  stockTotalAmount?: number;
  /**
   * 折前总金额
   */
  totalAmount?: number;
  /** 税率 */
  tax?: string;
};
