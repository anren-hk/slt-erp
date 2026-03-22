export interface MallOrderListPageParams {
  orderCreateTimeStart?: string;
  orderCreateTimeEnd?: string;
  payTimeStart?: string;
  payTimeEnd?: string;
  deliveryTimeStart?: string;
  deliveryTimeEnd?: string;
  extOriginalIdList?: string[];
  sourceExtOriginalIdList?: string[];
  platformSkuCodeList?: string[];
  platformGoodsCodeList?: string[];
  platformSkuIdList?: string[];
  platformGoodsIdList?: string[];
  tradeStatus?: string;
  shopIdList?: string[];
  transferStatus?: string;
  transferType?: string;
  srcChannelList?: string[];
  payStatus?: string;
  [property: string]: any;
}

export interface MallOrderListPageResult {
  [property: string]: any;
  id: string;
  gmtModified: string;
  deliveryTime: string;
  tenantId: string;
  tenantName: string;
  platformType: number;
  extOriginalId: string;
  sourceExtOriginalId: string;
  shopId: string;
  shopName: string;
  businessType: number;
  buyerWords: string;
  sellerWords: string;
  tradeStatus: number;
  tradeStatusCaption: string;
  payStatus: number;
  payStatusCaption: string;
  refundStatus: number;
  orderCreateTime: string;
  payTime: string;
  payType: number;
  postAmount: string;
  totalAmount: string;
  shopDiscountAmount: string;
  platformDiscountAmount: string;
  payAmount: string;
  sellerActualReceiveAmount: string;
  transferStatus: number;
  transferStatusCaption: string;
  transferType: number;
  transferTypeCaption: string;
  srcChannel: number;
  srcChannelCaption: string;
  province: string;
  city: string;
  area: string;
  town: string;
  receiverName: string;
  receiverMobile: string;
  receiverTel: string;
  receiverAddress: string;
  plainOrderFlag: boolean;
  shopLogoUrl?: string;
  platformContactLogUrl?: string;
}

/** 原始订单列表，表尾合计响应字段 */
export type MallOrderTotalDataResponse = {
  /** 买家实付合计 */
  totalPayAmount: string;
  /** 商家实收合计 */
  totalSellerActualReceiveAmount: string;
  /** 运费收入合计 */
  totalPostAmount: string;
  /** 店铺优惠合计 */
  totalShopDiscountAmount: string;
  /** 平台优惠合计 */
  totalPlatformDiscountAmount: string;
};

export interface MallOrderGoodsListResult {
  id: string;
  status: boolean;
  gmtModified: string;
  mallOrderId: string;
  extOriginalId: string;
  extGoodsOriginalId: string;
  logisticsCode: string;
  logisticsNo: string;
  platformGoodsId: string;
  platformGoodsName: string;
  platformGoodsCode: string;
  platformSkuId: string;
  platformSkuCode: string;
  platformGoodsPicUrl: string;
  platformGoodsSpec: string;
  giftFlag: boolean;
  goodsNum: string;
  orderStatus: number;
  orderStatusCaption: string;
  refundStatus: number;
  refundStatusCaption: string;
  deliveryTime: string;
  deadlineDeliveryTime: string;
  price: string;
  totalAmount: string;
  goodsAmount: string;
}

export interface OmsMallOrderAsyncManualOrderDownloadParams {
  orderDownloadType: number; // 订单下载类型 1 店铺 2 单号
  shopIdList: string[]; // 店铺集合
  orderDownloadStart?: string | null; // 开始时间
  orderDownloadEnd?: string | null; // 结束时间
  extOriginalIdList?: string[]; // 外部商城
  /**平台业务类型 */
  kttDownloadType?: number;
  [property: string]: any;
}

/**订单解密 */
export type OmsSaleOrderReceiveInfoDecryptParams = {
  /**1：姓名、2：手机、3：地址 */
  decryptType: number;
  /**原始订单解密 */
  mallOrderIdList?: string[];
  /**订单处理解密-内部订单号 */
  saleOrderId?: string;
};
