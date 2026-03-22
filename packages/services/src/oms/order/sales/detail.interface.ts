import type { BasicGoodsPageSkuDTO } from '@slt/services';
import type {
  CreateBusinessType,
  OrderSourceTypeEnum,
  PlatformTypeEnum,
  OrderBillBusinessType,
} from '@slt/utils';
import type { CommonRecord } from '@slt/base-utils';

interface SaleOrderFinanceVO {
  id: number;
  wholeDiscountAmount: number;
  discountedAmount: number;
  postAmount: number;
  userPostAmount: number;
  totalReceiveAmount: number;
  usePreReceiveAmount: number;
  receiveAmount: number;
  receiveAccountId: number;
  receiveAccountName: string;
  receiveSettleType: number;
  purchasePayAmount: number;
  purchaseRealPayAmount: number;
  usePrePayAmount: number;
  leftPayAmount: number;
  payAccountId: number;
  payAccountName: string;
  paySettleType: number;
  debtAmount: number;
  shopDiscountAmount: number;
  platformDiscountAmount: number;
  saleOrderId: number;
}

interface SaleOrderInvoiceVO {
  id: number;
  saleOrderId: number;
  invoiceType: number;
  invoiceTitle: string;
  invoiceAmount: number;
  invoiceTaxNo: string;
  depositBank: string;
  bankAccount: string;
  registerAddress: string;
  contactTel: string;
}

interface SaleOrderLogVo {
  //这里假设是一个空对象
  [key: string]: any;
}

interface SaleOrderDetailVo {
  id: number;
  status: boolean;
  orderMarkList: number[];
  saleOrderId: number;
  supplierId: string;
  supplierName: string;
  goodsNum: number;
  goodsPic: string;
  goodsId: number;
  goodsCode: string;
  goodsName: string;
  skuId: number;
  skuCode: string;
  skuName: string;
  goodsSpec: string;
  combine: boolean;
  price: number;
  amount: number;
  originalPrice: number;
  discountedAllocationAmount: number;
  discountAmount: number;
  purchasePrice: number;
  purchaseAmount: number;
  giftFlag: boolean;
  changeAmount: number;
  platformOrderStatus: number;
  platformOrderStatusCaption: string;
  refundStatus: number;
  refundStatusCaption: string;
  platformGoodsId: string;
  platformGoodsName: string;
  platformGoodsCode: string;
  platformSkuId: string;
  platformSkuName: string;
  platformSkuCode: string;
  payTime: string;
  deadlineDeliveryTime: string;
}

export interface SendInfo {
  addressId: Array<{ label: string; value: string }>;
  detailAddress: string;
}
/**
 * @description 订单详情DTO
 */ export type OrderData = {
  id: string;
  orderMarkList?: number[];
  mallOrderId?: number;
  extOriginalId?: string;
  sourceExtOriginalId?: string;
  mallOrderStatus?: number;
  mallOrderStatusCaption?: string;
  orderStatus?: number;
  orderStatusCaption?: string;
  exceptionId?: string;
  exceptionName?: string;
  exceptionDesc?: string;
  tag?: string;
  shopId?: number;
  shopName?: string;
  shopLogoUrl?: string;
  buyerNick?: string;
  warehouseId?: string;
  businessType?: CreateBusinessType | OrderBillBusinessType;
  warehouseName?: string;
  deliveryMethod?: number;
  deliveryMethCaption?: string;
  logisticsId?: string;
  logisticsName?: string;
  logisticsNo?: string;
  designatedLogisticsName?: string;
  remark?: string;
  buyerWords?: string;
  sellerWords?: string;
  sellerFlag?: string;
  salesManId?: number;
  salesManIdCaption?: string;
  leftDeliveryTime?: string;
  deadlineDeliveryFlag?: number;
  deadlineDeliveryTime?: string;
  tenantId?: number;
  tenantName?: string;
  distributorId?: number;
  distributorName?: string;
  supplierId?: number;
  supplierName?: string;
  orderCreateTime?: string;
  payTime?: string;
  deliveryTime?: string;
  totalWeight?: string;
  goodsCategoryNum?: number;
  goodsPackageNum?: number;
  syncDeliveryStatus?: number;
  syncDeliveryStatusCaption?: string;
  printStatus?: number;
  printStatusCaption?: string;
  printTime?: string;
  inspectionStatus?: number;
  inspectionStatusCaption?: string;
  inspectionTime?: string;
  receiverName?: string;
  receiverMobile?: string;
  receiverTel?: string;
  province?: string;
  city?: string;
  area?: string;
  town?: string;
  receiverAddress?: string;
  saleOrderFinanceVO?: SaleOrderFinanceVO;
  saleOrderInvoiceVO?: SaleOrderInvoiceVO;
  saleOrderLogVoList?: SaleOrderLogVo[];
  saleOrderDetailVoList: SaleOrderDetailVo[];
  addressDTO?: any;
  lastAddressId?: string;
  srcChannel: OrderSourceTypeEnum;
  platformType: PlatformTypeEnum;
  weight: number;
  detailAddress?: string;
  deliveryAddress?: {
    label: string | undefined;
    value: string | undefined | number;
  }[];
  sendInfo?: SendInfo;
  postAmount?: number;
};

export type OmsOrderSalesDetailtParams = {
  /** 当前租户Id*/
  tenantId?: number;
  /** 订单Id*/
  saleOrderId: string;
  /** 订单Id集合 */
  saleOrderIdList?: number[];
};

export type OmsOrderSalesChangeWareHouseParams = {
  /** 修改类型 1 智能分仓策略 2 手动指定仓库*/
  modifyType: number;
  /** 订单范围类型 1 选中订单 2 符合查询条件的订单*/
  orderRangeType: number;
  /** 订单Id集合 */
  saleOrderIdList?: string[];
  pageQuery?: CommonRecord;
  /**仓库id */
  warehouseId?: string;
};

export type OmsOrderSalesChangeAddressParams = {
  /** 租户Id，可选 */
  tenantId?: number;
  /** 租户名称，可选 */
  tenantName?: string;
  /** 系统订单Id，必需 */
  saleOrderId?: string;
  /** 收件人名称，必需 */
  receiverName: string;
  /** 收件人手机，必需 */
  receiverMobile: string;
  /** 收件人电话，必需 */
  receiverTel: string;
  /** 省，必需 */
  province: string;
  /** 市，必需 */
  city: string;
  /** 区，必需 */
  area: string;
  /** 街道，必需 */
  town: string;
  /** 详细地址，必需 */
  receiverAddress: string;
  /** 加密收件人姓名，可选 */
  encryptedReceiverName?: string;
  /** 加密收件人手机，可选 */
  encryptedReceiverMobile?: string;
  /** 加密收件人详细地址，可选 */
  encryptedReceiverAddress?: string;
  /** oaid，可选 */
  oaid?: string;
  /** 收件人信息扩展，可选 */
  receiverInfoExtJson?: string;
  /** 末级地址Id，必需 */
  lastAddressId: string;
};

export type OmsOrderSalesActionsParams = {
  saleOrderIdList?: string[];
  saleOrderIds?: string[];
  saleOrderId?: string;
  reasonCode?: number;
  saleOrderDetailId?: string;
  query?: Record<string, any>;
};

/**
 * @description 更改物流DTO
 */
export type ChangeLogisticsParams = {
  /** 修改类型 1 智能分仓策略 2 手动指定仓库 */
  modifyType: number;
  /** 订单范围类型 1 选中订单 2 符合查询条件的订单 */
  orderRangeType: number;
  /** 分页查询参数 */
  pageQuery?: CommonRecord;
  saleOrderIdList?: string[];
  /** 物流Id */
  logisticsId?: string;
};
/**
 * @description 更改Tag
 */
export type UpdateTagParams = {
  /** 订单Id集合 */
  orderIds: string[];
  /** 标签名称数组 */
  tagNames: string[];
};

/**
 * @description 批量修改订单旗帜与备注,旗帜与备注至少修改一项
 */
export type UpdateFlagOrRemarkParams = {
  /** 旗帜：不传则为不修改 (0, 灰色),(1, 红色),(2, 黄色),(3, 绿色),(4, 蓝色),(5, 紫色),(6, 橙色),(7, 浅蓝),(8, 浅粉),(9, 深绿),(10, 桃红); */
  sellerFlag?: number;
  /** 备注信息，不传则为不修改 */
  remark?: string;
  id: string;
  /**true为追加，false为覆盖 */
  remarkAppend?: boolean;
  /**true为追加，false为覆盖 */
  sellerWordsAppend?: boolean;
  sellerWords?: string;
};

// detail.interface.ts

// 其他已有接口定义...

export type OrderDetailGoodsRequest = {
  goodsNum: number;
  goodsPic: string;
  goodsId: string;
  goodsCode: string;
  goodsName: string;
  skuId: string;
  skuCode: string;
  skuName: string;
  weight: string;
  price: number;
  goodsAmount: number;
  originalPrice: number;
  discountRate: number;
  discountedAllocationAmount: number;
  purchasePrice: number;
  purchaseAmount: number;
  supplierId: number;
  supplierName: string;
  giftFlag?: boolean; // 可选字段，仅在赠品中使用
};
/**新增商品参数 */
export type OmsOrderSalesAddGoodsParams = {
  saleOrderId: string;
  orderDetailRequest?: BasicGoodsPageSkuDTO;
  saleOrderDetailRequestList?: BasicGoodsPageSkuDTO[];
  saleOrderDetailRequest?: BasicGoodsPageSkuDTO[];
};

export type NewBasicGoodsPageSkuDTO = BasicGoodsPageSkuDTO & {
  giftFlag?: true;
};

/**新增赠品参数 */
export type OmsOrderSalesAddGiftParams = {
  saleOrderId: string;
  orderDetailRequest?: NewBasicGoodsPageSkuDTO;
  saleOrderDetailRequestList?: NewBasicGoodsPageSkuDTO[];
};

/**更换商品 */
export type OmsOrderSalesDetailReplaceGoodsParams =
  OmsOrderSalesAddGoodsParams & {
    saleOrderDetailId: string;
  };
/**更换赠品 */
export type OmsOrderSalesDetailReplaceGiftParams =
  OmsOrderSalesAddGiftParams & {
    saleOrderDetailId: string;
  };

/***取消订单 & 反取消订单 params */
export type OmsOrderCancelOrReverseParams = {
  saleOrderIds: string[];
};

export type OmsOrderDetailCancelReasonDTO = {
  code: string;
  reason: string;
};

export type OmsOrderReshipmentParams = {
  /** 订单Id集合 */
  saleOrderId?: string;
  userLogisticsId?: string;
  logisticsNo?: string;
};

export type OmsSaleOrderGoodsChangeMultiParams = {
  saleOrderId: string;
  saleOrderDetailId: string;
  /**更换商品信息 */
  saleOrderDetailRequestList?: BasicGoodsPageSkuDTO[];
};
