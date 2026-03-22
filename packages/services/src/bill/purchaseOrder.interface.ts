import type { BillBusinessType } from '@slt/utils';
import type { PurchaseBillGoodsDTO } from './purchase.interface';

/** 采购订单分页查询参数 */
export interface PurchaseOrderPageQueryDTO {
  [key: string]: unknown;
  /** 单据编号 */
  billNo?: string;
  /** 外部单号 */
  extOrderNo?: string;
  /** 供应商ID */
  supplierId?: string;
  /** 仓库ID */
  warehouseId?: string;
  /** 单据日期开始 */
  billDateTimeStart?: string;
  /** 单据日期结束 */
  billDateTimeEnd?: string;
  /** 部门ID */
  departmentId?: string;
  /** 业务员ID */
  salesManId?: string;
  /** 商品规格ID列表 */
  skuIdList?: string[];
  /** 单据状态 */
  billStatus?: number;
  /** 收货状态 */
  receiveStatus?: number;
  /** 云仓推送状态 */
  wmsPushStatus?: number;
  /** 备注 */
  remark?: string;
  /** 页码 */
  page: number;
  /** 每页条数 */
  pageSize: number;
}

/** 采购订单商品明细 */
export interface PurchaseOrderGoodsDetailDTO {
  /** 商品ID */
  goodsId: string;
  /** 规格ID */
  skuId: string;
  /** 商品名称 */
  goodsName: string;
  /** 商品编码 */
  goodsCode: string;
  /** 规格名称 */
  skuName: string;
  /** 规格编码 */
  skuCode: string;
  /** 采购数量 */
  purchaseQty: number;
  /** 已收货数量 */
  receivedQty: number;
  /** 剩余收货数量 */
  remainingQty: number;
  /** 折前单价 */
  costAmount: number;
  /** 折前金额 */
  totalAmount: number;
  /** 折扣 */
  discount: number;
  /** 折后单价 */
  discountCostAmount: number;
  /** 折后金额 */
  discountTotalAmount: number;
  /** 预计到货日期 */
  expectedArrivalDate: string;
  /** 是否赠品 */
  isGift: boolean;
  /** 是否组合品 */
  isBom: boolean;
  /** 是否子商品 */
  isChild: boolean;
  /** 备注 */
  remark?: string;
}

/** 采购订单详情 */
export interface PurchaseOrderBillDetailDTO {
  /** 单据ID */
  id: string;
  /** 单据编号 */
  billNo: string;
  /** 外部单号 */
  extOrderNo?: string;
  /** 单据日期 */
  billDateTime: string;
  /** 预计交货日期 */
  expectedDeliveryDate: string;
  /** 业务类型 */
  businessType: BillBusinessType;
  /** 单据类型文本 */
  billTypeText: string;
  /** 仓库ID */
  warehouseId: string;
  /** 仓库名称 */
  warehouseName: string;
  /** 供应商ID */
  supplierId: string;
  /** 供应商名称 */
  supplierName: string;
  /** 业务员ID */
  salesManId?: string;
  /** 业务员名称 */
  salesManName?: string;
  /** 部门ID */
  departmentId?: string;
  /** 部门名称 */
  departmentName?: string;
  /** 部门全路径ID */
  wholeDepartmentId?: string[];
  /** 付款账户 */
  paymentAccount?: string;
  /** 结算方式 */
  settlementType?: string;
  /** 付款金额 */
  paymentAmount: number;
  /** 折后金额（本单应付） */
  discountTotalAmount: number;
  /** 本单欠款 */
  billArrears: number;
  /** 单据状态 */
  billStatus: number;
  /** 单据状态文本 */
  billStatusText: string;
  /** 收货状态 */
  receiveStatus: number;
  /** 收货状态文本 */
  receiveStatusText: string;
  /** 云仓推送状态 */
  wmsPushStatus: number;
  /** 云仓推送状态文本 */
  wmsPushStatusText: string;
  /** 备注 */
  remark?: string;
  /** 创建人ID */
  createUserId: string;
  /** 创建人名称 */
  createUserName: string;
  /** 创建时间 */
  gmtCreate: string;
  /** 修改时间 */
  gmtModified: string;
  /** 预计到货时间 */
  expectedArrivalTime?: string;
  /** 商品明细列表 */
  purchaseBillDetailList?: PurchaseOrderGoodsDetailDTO[];
}

/** 采购订单保存参数 */
export interface PurchaseOrderBillSaveDTO {
  /** 单据ID */
  id?: string;
  /** 单据编号 */
  billNo?: string;
  /** 外部单号 */
  extOrderNo?: string;
  /** 单据日期 */
  billDateTime?: string;
  /** 预计交货日期 */
  expectedArrivalTime?: string;
  /** 业务类型 */
  businessType?: BillBusinessType;
  /** 供应商ID */
  supplierId?: string;
  /** 仓库ID */
  warehouseId?: string;
  /** 业务员ID */
  salesManId?: string;
  /** 部门ID */
  departmentId?: string;
  /** 单据状态 */
  billStatus?: number;
  /** 付款账户 */
  paymentAccount?: string;
  /** 结算方式 */
  settlementType?: string;
  /** 付款金额 */
  paymentAmount?: number;
  /** 本单欠款 */
  billArrears?: number;
  /** 备注 */
  remark?: string;
  /** 商品明细列表 */
  purchaseBillDetailList?: PurchaseBillGoodsDTO[];
  /**  */
  advancePayment?: number;
}

export type StockPurchaseBillQueryHistoryPurchasePriceVO = {
  list: PurchaseBillQueryHistoryList[];
  lowestPrice: string;
  highestPrice: string;
};

export type PurchaseBillQueryHistoryList = {
  id: string;
  billId: string;
  billDateTime: string;
  supplierId: string;
  supplierName: string;
  costAmount: string;
  discountCostAmount: string;
  discount: string;
  purchaseQty: string;
};
