import type { BillBusinessType } from '@slt/utils';
export interface SalesReturnConnectBill {
  id: string;
  tenantId: string;
  billNo: string;
  billType: string;
  billTypeText: string;
  businessType: string;
  businessTypeText: string;
  billDateTime: string;
  shopId: string;
  shopName: string;
  warehouseId: string;
  warehouseName: string;
  consumerId: string;
  consumerName: string;
  departmentId: string;
  departmentName: string;
  wholeDepartmentId: string[];
  salesManId: string;
  salesManName: string;
  buyerAccount: string;
  logisticsCompanyId: string;
  logisticsCompanyName: string;
  logisticsNo: string;
  totalAmount: string;
  discountTotalAmount: string;
  totalQty: string;
  discountAmount: string;
  receivedArrears: string;
  payableArrears: string;
  consigneeName: string;
  consigneePhone: string;
  consigneeAddressId: string;
  consigneeDetailAddress: string;
  billStatus: number;
  billStatusText: string;
  createType: number;
  createTypeText: string;
  remark: string;
  createUserId: string;
  createUserName: string;
  delete: boolean;
  gmtCreate: string;
  gmtModified: string;
}

// 销售退货单详情类型声明
export interface SalesReturnedDetailDTO {
  /** 单据ID */
  id: string;
  /** 业务类型 */
  businessType: BillBusinessType;
  /** 单据编号 */
  billNo: string;
  /** 单据日期 */
  billDateTime: string;
  /** 店铺ID */
  shopId: string;
  /** 仓库ID */
  warehouseId: string;
  /** 客户ID */
  consumerId: string;
  /** 部门ID */
  departmentId: string;
  /** 业务员ID */
  salesManId: string;
  /** 买家账号 */
  buyerAccount: string;
  /** 物流公司ID */
  logisticsCompanyId: string;
  /** 物流单号 */
  logisticsNo: string;
  /** 折前总金额 */
  totalAmount: number;
  /** 折后总金额|本单应收 */
  discountTotalAmount: number;
  /** 优惠金额 */
  discountAmount: number;
  /** 运费收入 */
  freightAmount: number;
  /** 收款账户ID */
  receivedAccountId: string;
  /** 收款金额 */
  receivedAmount: number;
  /** 结算方式 */
  receivedSettlementType: string;
  /** 收货人姓名 */
  consigneeName: string;
  /** 收货人手机号 */
  consigneePhone: string;
  /** 收货人电话 */
  consigneeTelephone: string;
  /** 收货地址ID */
  consigneeAddressId: string;
  /** 收货详细地址 */
  consigneeDetailAddress: string;
  /** 预收金额 */
  prepaidPayment: number;
  /** 单据状态 */
  billStatus: number;
  /** 备注 */
  remark: string;
  /** 商品明细列表 */
  saleBillDetailList: SaleReturnBillDetailDTO[];
  goodsList?: SaleReturnBillDetailDTO[];
  preReceivableAmount?: any;
  totalReceivableAmount?: number;
  /** 本单欠款 */
  receivedArrears?: number;
  payableAmount?: number;
  returnFreightIncomeAmount?: number;
  settlementTime?: string;
  wholeDepartmentId?: string;
  shopName?: string;
  consumerName?: string;
  warehouseName?: string;
  /** 供应商名称 */
  supplierName?: string;
  /** 供应商id */
  supplierId?: string;
  extOriginalId?: string;
}

// 商品明细类型声明
export interface SaleReturnBillDetailDTO {
  /** 商品ID */
  goodsId: string;
  /** 规格ID */
  skuId: string;
  /** 销售数量 */
  saleQty: number;
  /** 折前单价 */
  costAmount: number;
  /** 折前金额 */
  totalAmount: number;
  /** 折扣 */
  discount: number;
  /** 分摊金额 */
  apportionAmount: number;
  /** 折后单价 */
  discountCostAmount: number;
  /** 折后金额 */
  discountTotalAmount: number;
  /** 备注 */
  remark: string;
  /** 是否组合品 */
  isBom: boolean;
  /** 是否赠品 */
  isGift: boolean;
  gift?: boolean;
  goodsNum?: number;
  apportionmentRatio?: number;
  isChild?: boolean;
  expand?: boolean;
  pricingPrice?: number;
  goodsName?: string; //商品名称
  goodsCode?: string; //商品编码
  skuName?: string; //规格名称
  skuCode?: string; //规格编码
  goodsNo?: string;
  goodsSkuName?: string;
  goodsSkuId?: string;
  goodsSkuNo?: string;
  id?: string;
  price?: number;
  /** 子商品明细列表（仅组合品有） */
  detailList?: SaleReturnBillDetailDTO[];
  /** 父级商品ID（仅子商品有） */
  parentId?: string;
  /** ISBN */
  isbn?: string;
  /** 出版社 */
  publisherName: string;
  /** 品牌 */
  brandName?: string;
  /** UID（前端使用） */
  uid?: string;
  /** 商品税率 */
  taxRate?: number | string;
  /** 税率 */
  tax?: number;
  /** 税额 */
  taxAmount?: string;
  /** 折前不含税单价 */
  taxCostAmount?: string;
  /** 折前不含税金额 */
  taxTotalAmount?: string;
  /** 折后不含税单价 */
  taxDiscountCostAmount?: string;
  /** 折后不含税金额 */
  taxDiscountTotalAmount?: string;
  extJson?: string;
  returnableNum?: number;
  /** 退货客户 */
  consumerId?: string;
  /** 原单退货-单据编号 */
  billNo?: string;
  /**  原单退货-单据id */
  billId?: string;
  /** 前端使用，原单退货关联的单据编号 */
  returnBillNo?: string;
  /** 前端使用，原单退货关联的单据id */
  returnBillId?: string;
  [key: string]: any;
}
