// OrderStatus.ts
import type {
  OrderBillBusinessType,
  AfterSalesBusinessType,
  OrderSourceTypeEnum,
  PlatformTypeEnum,
} from '@slt/utils';
import type {
  AfterSaleAttachmentDetailGroupVO,
  BasicSaleBillDetailDTO,
} from '@slt/services';
import type { AfterSalesReturnedStatus } from '../types';
export enum OrderStatus {
  /** 待审核 */
  WaitAudited = 1,
  /** 已审核 */
  HasAudited = 2,
  /** 已取消 */
  Canceled = 3,
}

/***售后异常状态*/
export enum AfterSaleExceptionStatus {
  推送供应商失败 = 1,
  供应商驳回 = 2,
  推送奇门失败 = 3,
  奇门取消失败 = 4,
  同步奇门收货失败 = 5,
}

/***退款状态 */
export enum RefundStatus {
  /** 无需退款*/
  NoRefundRequired = 1,
  /**待退款 */
  WaitRefund = 2,
  /**已退款 */
  Refunded = 3,
}

export enum ReturnedStatus {
  /** 无需退货*/
  NoRefundRequired = 1,
  /**卖家未收货 */
  SellerNotGoods = 2,
  /***卖家已收货 */
  SellerHasReceiveGoods = 3,
  /***全部收货 */
  SellerAllReceived = 4,
  /***部分收货 */
  SellerPartReceived = 5,
}

export type OrderAction =
  | 'Approve'
  | 'ReverseApprove'
  | 'CancelOrder'
  | 'ReverseCancelOrder'
  | 'ConfirmReceiveGoods'
  | 'CancelReceiveGoods';

export const OrderActionsByStatus: Record<number, OrderAction[]> = {
  [OrderStatus.WaitAudited]: ['Approve', 'CancelOrder'],
  [OrderStatus.HasAudited]: ['ReverseApprove'],
  [OrderStatus.Canceled]: ['ReverseCancelOrder'],
};

export const OrderStatusTextMap: Record<number, string> = {
  [OrderStatus.WaitAudited]: '待审核',
  [OrderStatus.HasAudited]: '已审核',
  [OrderStatus.Canceled]: '已取消',
};

export const OrderStatusTextMapColor: Record<number, string> = {
  [OrderStatus.WaitAudited]: 'orange',
  [OrderStatus.HasAudited]: 'cyan',
  [OrderStatus.Canceled]: 'red',
};

// 新增 OrderAction 的中文映射
export const OrderActionTextMap: Record<string, string> = {
  Approve: '审核',
  ReverseApprove: '反审核',
  ConfirmReceiveGoods: '确认收货',
  CancelOrder: '取消',
  ReverseOrder: '反取消',
  ReverseCancelOrder: '反取消订单',
  // RevokeShipped: '撤销已发货',
};

export const OrderDeadFlag: Record<string, string> = {
  1: 'red',
  2: 'orange',
};

export type ChangeGoodsListData = (
  index: number,
  flag: 'change' | 'delete',
  params?: Record<string, unknown>,
) => void;

export interface DeliveryAddress {
  addressId: ({
    label?: string;
    value?: string;
    key?: string | number;
  } | null)[];
  receiverAddress?: string;
  [key: string]: any;
}

export type SaleBillDetailDTO = BasicSaleBillDetailDTO & {
  uid: string;
  /**是否是子商品 */
  isChild?: boolean;
  /**子商品展开/收起 */
  expand?: boolean;
  weight?: number;
  [key: string]: any;
};

export interface AfterSaleDetailFormType {
  // 基本信息
  id: string;
  saleOrderId?: string;
  afterSaleTypeInfo?: {
    id?: string;
    label?: string;
    value?: string;
  };
  afterSaleType?: AfterSalesBusinessType | undefined;
  mallAfterSaleTypeCaption?: string;
  srcChannelCaption?: string;
  reissueSaleOrderId: string;
  warehouseInfo?: {
    id?: string;
    label?: string;
    value?: string;
  };
  returnLogisticsName?: {
    label?: string;
    value?: string;
  };
  srcChannel?: OrderSourceTypeEnum;
  returnLogisticsNo?: string;
  returnStatusCaption?: string;
  confirmReceiptTime?: string;
  confirmTime?: string;
  refundTime?: string;
  gmtCreate?: string;
  deadlineProcessTime?: string;
  leftProcessTime?: string;
  deadlineProcessFlag?: number;
  shopName?: string;
  buyerNick?: string;
  shopLogoUrl?: string;
  buyerNickLogoUrl?: string;
  extOriginalId?: string;
  afterExtOriginalId?: string;
  mallAfterSaleStatusCaption?: string;
  businessType: OrderBillBusinessType;

  // 留言备注旗帜
  buyerRefundWords?: string;
  sellerFlag?: string;
  sellerWords?: string;
  remark?: AfterSaleAttachmentDetailGroupVO;

  // 分销信息
  distributorName?: string;
  submitDistributorName?: string;
  refundStatusCaption?: string;
  supplierName?: string;
  submitSupplierCaption?: string;
  supplierAfterSaleStatusCaption?: string;
  supplierRefundStatusCaption?: string;
  supplierRefundAmount?: number;
  supplierRefundRealAmount?: number;

  // 金额信息
  refundAmount?: number;
  refundRealAmount?: number;
  goodsReturnAmount?: number;
  refundPostAmount?: number;

  // 地址信息
  deliveryAddress?: DeliveryAddress;
  receiverName?: string;
  receiverMobile?: string | number;
  receiverTel?: string;
  sendInfo?: {
    addressId: ({ label?: string; value?: string } | null)[];
    detailAddress?: string;
  };
  platformType?: PlatformTypeEnum;
  returnStatus?: AfterSalesReturnedStatus;
  afterSaleStatus?: OrderStatus;
  // 商品信息
  detailVOList?: SaleBillDetailDTO[];
  extJson?: string;
  qiMenSupplierFlag?: boolean;

  submitSupplier?: number;
  supplierId?: string;
  // 扩展字段
  [key: string]: any;
}
