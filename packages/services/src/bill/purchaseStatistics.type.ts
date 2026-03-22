/** ------------------------- -----报表抬头统计信息-------------------------------- */
/** 报表抬头统计信息，请求参数 */
export type RequestPurchaseHeaderStatisticsQueryData = {
  /** 开始时间 */
  startTime?: Date;
  /** 结束时间 */
  endTime?: Date;
  /** 商品skuId */
  skuIds?: string[];
  /** 仓库id */
  warehouseId?: string;
  /** 供应商id */
  supplierId?: string;
  /** 统计类型 */
  reportType?: number;
  /** 单据编号 */
  billNo?: string;
  /** 单据类型 */
  billTypes?: string[];
};
/** 报表抬头统计信息，响应参数 */
export type ResponsePurchaseHeaderStatisticsData = {
  /** 单据总数 */
  billCount: number;
  /** 采购数量 */
  purchaseCount: number;
  /** 退货数量 */
  returnCount: number;
  /** 采购单据总数 */
  totalPurchaseCount: number;
  /** 采购金额 */
  purchaseAmount: string;
  /** 退货金额 */
  returnAmount: string;
  /** 采购合计金额 */
  totalAmount: string;
  /** 采购折后金额 */
  purchaseDiscountAmount: string;
  /** 退货折后金额 */
  returnDiscountAmount: string;
  /** 合计折后金额 */
  totalDiscountAmount: number;
  /** 折后不含税金额合计 */
  totalTaxDiscountTotalAmount: string;
  /** 税额合计 */
  totalTaxAmount: string;
  /** 单据总数 */
  billTotalNum?: number;
  /** 采购总数  */
  goodsTotalNum?: number;
  purchaseTotalAmount?: number;
  discountTotalAmount?: number;
};
/** ---------------------采购汇总统计--------------------- */
/** 采购汇总统计-统一筛选请求参数 */
export type RequestPurchaseCollectStatisticsQueryData =
  RequestPurchaseHeaderStatisticsQueryData;
/** 采购汇总统计-统一响应参数 */
export type ResponsePurchaseCollectStatisticsData = {
  id: string;
  /** 图片 */
  image: string;
  /** 商品id */
  goodsId: string;
  /** 规格id */
  skuId: string;
  /** 商品编码 */
  goodsNo: string;
  /** 商品名称 */
  goodsName: string;
  /** 规格编码 */
  skuCode: string;
  /** 规格名称 */
  skuName: string;
  /** 供应商id */
  supplierId: string;
  /** 供应商编码 */
  supplierCode: string;
  /** 供应商名称 */
  supplierName: string;
  /** 仓库id */
  warehouseId: string;
  /** 仓库编码 */
  warehouseCode: string;
  /** 仓库名称 */
  warehouseName: string;
  /** 采购数量 */
  purchaseQty: string;
  /** 退货数量 */
  returnQty: string;
  /** 采购合计数量 */
  purchaseTotalQty: string;
  /** 采购金额 */
  purchaseAmount: string;
  /** 退货金额 */
  returnAmount: string;
  /** 采购合计金额 */
  purchaseTotalAmount: number;
  /** 采购均价 */
  purchaseCostAmount: string;
};

/** ---------------------采购明细统计--------------------- */
/** 采购明细统计-筛选请求参数 */
export type RequestPurchaseDetailStatisticsQueryData =
  RequestPurchaseHeaderStatisticsQueryData;
/** 采购明细统计-响应参数 */
export type ResponsePurchaseDetailStatisticsData = {
  id: string;
  /** 单据时间 */
  billDateTime: Date;
  /** 单据id */
  billId: string;
  /** 单据编号 */
  billNo: string;
  /** 单据类型code */
  billType: string;
  /** 单据类型描述 */
  billTypeDesc: string;
  /** 供应商id */
  supplierId: string;
  /** 供应商名称 */
  supplierName: string;
  /** 仓库id */
  warehouseId: string;
  /** 仓库名称 */
  warehouseName: string;
  /** 图片地址 */
  imgPath: string;
  /** 商品id */
  goodsId: string;
  /** 商品名称 */
  goodsName: string;
  /** 商品编码 */
  goodsNo: string;
  /** 规格名称 */
  skuName: string;
  /** 规格编码 */
  skuNo: string;
  /** 规格id */
  skuId: string;
  /**是否是组合品 */
  isBom: boolean;
  /** 数量 */
  qty: string;
  /** 折前单价 */
  costAmount: string;
  /** 折前总金额 */
  totalAmount: string;
  /** 折扣率 */
  discount: string;
  /** 折后单价 */
  discountCostAmount: string;
  /** 折后总金额 */
  discountTotalAmount: string;
  /** 业务员id */
  salesManId: string;
  /** 业务员名称 */
  salesManName: string;
  /** 部门id */
  departmentId: string;
  /** 部门名称 */
  departmentName: string;
  /** 备注 */
  remark: string;
};
