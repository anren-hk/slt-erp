import type { IOption } from '@slt/base-ui';
import type { CommonTableResultVO } from '../common.types';

export interface BillSalePageQueryParams {
  page?: number;
  pageSize?: number;
  no?: string;
  consumerId?: string;
  warehouseId?: string;
  billDateTimeStart?: string;
  billDateTimeEnd?: string;
  shopId?: string;
  salesManId?: string;
  businessType?: string;
  skuId?: string;
  billStatus?: string;
  departmentId?: string[] | string;
  skuIdList?: IOption[];
}

/** 出库单，数据合计响应字段 */
export type BillSaleBillTotalDataResponse = {
  /** 商品总价合计 */
  discountTotalAmount: number;
  /** 本单欠款合计 */
  totalReceivedArrears: number;
  /** 运费收入合计 */
  totalFreightAmount: number;
  /** 运费成本合计 */
  totalFreightCostAmount: number;
  /** 单据优惠金额合计 */
  totalDiscountAmount: number;
  /** 单据商品成本 */
  totalBillCostAmount: number;
  /** 毛利 */
  totalNetProfitAmount: number;
  /** 单据金额 */
  billAmount: number;
};

export type BillSalePageQueryResponse =
  CommonTableResultVO<BillSalePageQueryDTO>;

export interface BillSalePageQueryDTO {
  id: string;
  tenantId: string;
  billNo: string;
  billType: string;
  businessType: string;
  billDateTime: string;
  shopId: string;
  warehouseId: string;
  consumerId: string;
  departmentId: string;
  salesManId: string;
  buyerAccount: string;
  logisticsCompanyId: string;
  logisticsNo: string;
  totalAmount: number;
  discountTotalAmount: number;
  totalQty: number;
  discountAmount: number;
  freightAmount: number;
  receivedAccountId: string;
  receivedAmount: number;
  receivedSettlementType: number;
  consigneeName: string;
  consigneePhone: string;
  consigneeTelephone: string;
  consigneeAddressId: string;
  consigneeDetailAddress: string;
  prepaidPayment: number;
  billStatus: number;
  createType: number;
  remark: string;
  createUserId: string;
  createUserName: string;
  modifiedUserId: string;
  modifiedUserName: string;
  delete: boolean;
  gmtCreate: string;
  gmtModified: string;
  supplierName: string;
  [key: string]: any;
}

/**
 * 采购单接口定义
 */
export type AddSaleBillParams = {
  /**
   * 单据id
   */
  id?: string;

  /**
   * 业务类型
   */
  businessType: string;

  /**
   * 单据编号
   */
  billNo: string;

  /**
   * 单据日期时间
   */
  billDateTime: string;

  /**
   * 供应商id
   */
  supplierId: string;

  /**
   * 仓库id
   */
  warehouseId: string;

  /**
   * 业务员id
   */
  salesManId?: string;

  /**
   * 部门id
   */
  departmentId?: string;

  /**
   * 单据备注
   */
  remark?: string;

  /**
   * 本单应付
   */
  totalAmount: number;

  /**
   * 付款账户id
   */
  paymentAccount: string;

  /**
   * 结算方式id
   */
  settlementType: string;

  /**
   * 付款金额
   */
  paymentAmount: number;

  /**
   * 使用预付款余额额度
   */
  advancePayment: number;

  /**
   * 本单欠款
   */
  receivedArrears: number;

  /**
   * 出库单状态
   * 保存时需要，如果保存为草稿则传1，如果直接保存为数据则传2
   */
  billStatus: 1 | 2;

  saleBillDetailList: BasicSaleBillDetailDTO[];
  /** 外部单号 */
  extOriginalId?: string;
};

/**商品信息价格明细数据 */
export type BasicSaleBillDetailDTO = {
  id: string;
  /** 商品id */
  goodsId: string;
  /** 规格id */
  skuId: string;
  /** 出库数量 */
  saleQty?: number;
  /** 折扣
   * 默认为1，折扣以小数计数，如0.9为9折，支持两位小数
   */
  discount?: number;
  /** 优惠分摊金额 */
  discountAmount?: number;
  /** 备注 */
  remark: string;
  /** 是否套餐 */
  isBom: boolean;
  /** 是否赠品 */
  isGift: boolean;
  /**子商品分摊比例 */
  ratio: number;
  /**商品名称 */
  goodsName: string;
  /**商品编码 */
  goodsCode: string;
  /**规格名称 */
  skuName: string;
  /**规格编码 */
  skuCode: string;
  /**组合品-子商品信息价格明细数据 */
  detailList: BasicSaleBillDetailDTO[];
  /**商品所在行号 */
  resourceRowId: number;
  /** 商品所在单据编号 */
  billNo?: string | null;
  /** 商品所在单据id */
  billId?: string | null;
  /**商品编码 */
  goodsNo?: string;
  /**规格名称 */
  goodsSkuName?: string;
  /**规格编码 */
  goodsSkuNo?: string;
  /**isbn */
  isbn?: string;
  /**出版社 */
  publisherName?: string;
  /**品牌 */
  brandName?: string;
  /**定价 */
  pricingPrice?: string;
  /**定价 */
  price?: string;
  /** 退货客户 */
  consumerId?: string;
  /** ------------------------------ */
  /** 折前单价|含税单价 */
  costAmount?: number;
  /** 折前金额|含税金额 */
  totalAmount?: number;
  /** 折前税后单价 */
  taxCostAmount?: number;
  /** 折前税后金额 */
  taxTotalAmount?: number;

  /** 折后单价|折后含税单价 */
  discountCostAmount?: number;
  /** 折后金额|折后含税金额 */
  discountTotalAmount?: number;
  /** 折后税后单价(折后不含税单价) */
  taxDiscountCostAmount?: number;
  /** 折后税后金额(折后不含税金额) */
  taxDiscountTotalAmount?: number;
  /** 税率 */
  tax?: number;
  /** 税额 */
  taxAmount?: number;
  /** 商品额外信息 */
  extJson?: string;
};

export type SaleBillDetailParams = AddSaleBillParams & {
  /**制表人 */
  createUserName?: string;
  /**制表时间 */
  gmtCreate?: string;
  /**保存时间 */
  gmtModified?: string;
};
