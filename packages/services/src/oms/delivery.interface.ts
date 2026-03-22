import type {
  SaleOrderDetailVO,
  SaleOrderFinanceVO,
  SaleOrderInvoiceVO,
} from './sale.interface';
import type {
  AddressDTO,
  OrderMarkVO,
  SellerFlagKvDTO,
} from './saleV2.interface';

export type SaleOrderDeliveryPageParams = {
  /**
   * 收件人区
   */
  areaList?: string[];
  /**
   * 业务类型
   */
  businessTypeList?: string[];
  /**
   * 买家账号
   */
  buyerNickList?: string[];
  /**
   * 买家留言
   */
  buyerWords?: string;
  /**
   * 买家留言标识
   * 1 不过滤 2 有留言 3 无留言
   */
  buyerWordsFlag?: number;
  /**
   * 商品品类数max
   */
  categoryNumMax?: number;
  /**
   * 商品品类数min
   */
  categoryNumMin?: number;
  /**
   * 收件人市
   */
  cityList?: string[];
  /**
   * 截止发货结束时间
   */
  deadlineDeliveryTimeEnd?: string;
  /**
   * 截止发货开始时间
   */
  deadlineDeliveryTimeStart?: string;
  /**
   * 配送方式
   */
  deliveryMethod?: number;
  /**
   * 分销商
   */
  distributorIdList?: string[];
  /**
   * 异常分类名称集合
   */
  exceptionIdList?: string[];
  /**
   * 需排除的业务类型
   */
  excludeBusinessTypeList?: number[];
  /**
   * 排除旗帜
   */
  excludeSellerFlagList?: string[];
  /**
   * 排除商品规格编码
   */
  excludeSkuCodeList?: string[];
  /**
   * 需排除的订单来源
   */
  excludeSrcChannelList?: number[];
  /**
   * 排除标签名称
   */
  excludeTagList?: string[];
  /**
   * 原始订单号集合
   */
  extOriginalIdList?: string[];
  /**
   * 查询字段
   */
  fields?: string;
  /**
   * 生成出库单状态
   */
  genBillStatusList?: string[];
  /**
   * 包含旗帜
   */
  includeSellerFlagList?: string[];
  /**
   * 包含商品规格编码
   */
  includeSkuCodeList?: string[];
  /**
   * 包含标签名称
   */
  includeTagList?: string[];
  /**
   * 验货结束时间
   */
  inspectionTimeEnd?: string;
  /**
   * 验货开始时间
   */
  inspectionTimeStart?: string;
  /**
   * 剩余发货结束时间
   */
  leftDeliveryTimeEnd?: string;
  /**
   * 剩余发货开始时间
   */
  leftDeliveryTimeStart?: string;
  /**
   * 物流公司
   */
  logisticsIdList?: string[];
  /**
   * 有无物流单号标识 1 有单号 2 无单号
   */
  logisticsNoFlag?: number;
  /**
   * 物流单号
   */
  logisticsNoList?: string[];
  /**
   * 线上交易状态
   */
  mallOrderStatusList?: string[];
  /**
   * 系统订单状态
   */
  orderStatusList?: number[];
  /**
   * 商品件数max
   */
  packageNumMax?: number;
  /**
   * 商品件数min
   */
  packageNumMin?: number;
  page?: number;
  pageSize?: number;
  /**
   * 支付时间结束时间
   */
  payTimeEnd?: string;
  /**
   * 支付时间开始时间
   */
  payTimeStart?: string;
  /**
   * 同步线上发货状态
   */
  platformDeliveryStatusList?: string[];
  /**
   * 店铺商品编码集合
   */
  platformGoodsCodeList?: string[];
  /**
   * 店铺商品Id集合
   */
  platformGoodsIdList?: string[];
  /**
   * 店铺规格编码集合
   */
  platformSkuCodeList?: string[];
  /**
   * 店铺规格Id集合
   */
  platformSkuIdList?: string[];
  /**
   * 平台下单结束时间
   */
  platOrderCreateTimeEnd?: string;
  /**
   * 平台下单开始时间
   */
  platOrderCreateTimeStart?: string;
  /**
   * 运费收入Max
   */
  postAmountMax?: number;
  /**
   * 运费收入Min
   */
  postAmountMin?: number;
  /**
   * 打印结束时间
   */
  printTimeEnd?: string;
  /**
   * 打印开始时间
   */
  printTimeStart?: string;
  /**
   * 收件人省
   */
  provinceList?: string[];
  /**
   * 查询类型 1 count 2 page
   */
  queryTypeFlag?: number;
  /**
   * 收件人手机号
   */
  receiveMobileList?: string[];
  /**
   * 收件人姓名
   */
  receiveNameList?: string[];
  /**
   * 系统备注
   */
  remark?: string;
  /**
   * 系统备注
   * 1 不过滤 2 有备注 3 无备注
   */
  remarkFlag?: number;
  /**
   * 内部单号集合
   */
  saleOrderIdList?: string[];
  /**
   * 商家实收Max
   */
  sellerActualReceiveAmountMax?: number;
  /**
   * 商家实收Min
   */
  sellerActualReceiveAmountMin?: number;
  /**
   * 卖家备注
   */
  sellerWords?: string;
  /**
   * 卖家备注标识
   * 1 不过滤 2 有备注 3 无备注
   */
  sellerWordsFlag?: number;
  /**
   * 店铺id集合
   */
  shopIdList?: string[];
  /**
   * 原始交易单号集合
   */
  sourceExtOriginalIdList?: string[];
  /**
   * 订单来源
   */
  srcChannelList?: string[];
  /**
   * 供应商
   */
  supplierIdList?: string[];
  /**
   * 租户Id
   */
  tenantId?: number;
  /**
   * 仓库
   */
  warehouseIdList?: string[];
  /**
   * 商品重量max
   */
  weightMax?: number;
  /**
   * 商品重量min
   */
  weightMin?: number;
  /**
   * 买家留言&卖家备注
   * 1 全部 2 无留言无备注 3 有留言或有备注
   */
  wordsFlag?: number;
  [property: string]: any;
};

export interface SaleOrderDeliveryPageDTO {
  /**
   * 地址信息DTO
   */
  addressDTO?: AddressDTO;
  /**
   * 区
   */
  area?: string;
  /**
   * 订单类型
   */
  businessType?: number;
  /**
   * 买家昵称
   */
  buyerNick?: string;
  /**
   * 买家留言
   */
  buyerWords?: string;
  /**
   * 市
   */
  city?: string;
  /**
   * 截止发货时间标识 1 已超时 2 快超时
   */
  deadlineDeliveryFlag?: number;
  /**
   * 截止发货时间
   */
  deadlineDeliveryTime?: string;
  /**
   * 配送方式名称 --
   */
  deliveryMethCaption?: string;
  /**
   * 配送方式
   */
  deliveryMethod?: number;
  /**
   * 发货单打印次数
   */
  deliveryOrderPrintCount?: number;
  /**
   * 发货单打印状态 0-未打印 1-已打印
   */
  deliveryOrderPrintStatus?: number;
  /**
   * 发货单打印状态名称
   */
  deliveryOrderPrintStatusCaption?: string;
  /**
   * 发货单打印时间
   */
  deliveryOrderPrintTime?: string;
  /**
   * 发货时间 --
   */
  deliveryTime?: string;
  /**
   * 平台、分销商ERP 指定物流名称
   */
  designatedLogisticsName?: string;
  /**
   * 优惠总金额
   */
  discountAmount?: number;
  /**
   * 分销商Id
   */
  distributorId?: number;
  /**
   * 分销商名称
   */
  distributorName?: string;
  /**
   * 异常分类描述
   */
  exceptionDesc?: string;
  /**
   * 异常分类Id
   */
  exceptionId?: number;
  /**
   * 异常分类名称
   */
  exceptionName?: string;
  /**
   * 线上交易单号
   */
  extOriginalId?: string;
  /**
   * 极速推单
   */
  fastPush?: boolean;
  /**
   * 生成销售出库单状态
   */
  genBillStatus?: number;
  /**
   * 生成销售出库单状态名称
   */
  genBillStatusCaption?: string;
  /**
   * 创建时间
   */
  gmtCreate?: string;
  /**
   * 商品销售金额
   */
  goodsAmount?: number;
  /**
   * 商品品类数
   */
  goodsCategoryNum?: number;
  /**
   * 商品件数
   */
  goodsPackageNum?: number;
  /**
   * 主键
   */
  id: string;
  /**
   * 验货状态
   */
  inspectionStatus?: number;
  /**
   * 验货状态名称
   */
  inspectionStatusCaption?: string;
  /**
   * 验货时间
   */
  inspectionTime?: string;
  /**
   * 收件人地址末级地址Id
   */
  lastAddressId?: string;
  /**
   * 剩余发货时间 --
   * 计算公式 快超时是差值大于 等于 0 小于 6 小时  已超时是小于 0
   */
  leftDeliveryTime?: string;
  /**
   * 物流公司Id
   */
  logisticsId?: string;
  /**
   * 物流公司名称 --
   */
  logisticsName?: string;
  /**
   * 物流单号
   */
  logisticsNo?: string;
  /**
   * 原始订单Id
   */
  mallOrderId?: string;
  /**
   * 平台订单状态
   */
  mallOrderStatus?: number;
  /**
   * 平台订单状态名称 --
   */
  mallOrderStatusCaption?: string;
  /**
   * 是否合并
   */
  merge?: boolean;
  /**
   * 下单时间 --
   */
  orderCreateTime?: string;
  /**
   * 订单标记集合
   */
  orderMarkList?: OrderMarkVO[];
  /**
   * 订单状态
   */
  orderStatus: number;
  /**
   * 订单状态名称 --
   */
  orderStatusCaption?: string;
  /**
   * 买家实付
   */
  payAmount?: number;
  /**
   * 支付时间 --
   */
  payTime?: string;
  /**
   * 订单收件人信息明密文标识
   */
  plainOrderFlag?: boolean;
  /**
   * 平台联系方式logo url
   */
  platformContactLogUrl?: string;
  /**
   * 平台优惠金额
   */
  platformDiscountAmount?: number;
  /**
   * 平台类型
   */
  platformType?: number;
  /**
   * 运费收入
   */
  postAmount?: number;
  /**
   * 物流单打印次数
   */
  printCount?: number;
  /**
   * 打印状态
   */
  printStatus?: number;
  /**
   * 打印状态名称
   */
  printStatusCaption?: string;
  /**
   * 打印时间
   */
  printTime?: string;
  /**
   * 省
   */
  province?: string;
  /**
   * 详细地址
   */
  receiverAddress?: string;
  /**
   * 收件人手机
   */
  receiverMobile?: string;
  /**
   * 收件人名称
   */
  receiverName?: string;
  /**
   * 收件人电话
   */
  receiverTel?: string;
  /**
   * 系统备注
   */
  remark?: string;
  /**
   * 销售出库单号
   */
  saleOrderBillNo?: string;
  /**
   * 商品行项信息
   */
  saleOrderDetailVoList?: SaleOrderDetailVO[];
  /**
   * 财务信息
   */
  saleOrderFinanceVO?: SaleOrderFinanceVO;
  /**
   * 发票信息
   */
  saleOrderInvoiceVO?: SaleOrderInvoiceVO;
  /**
   * 日志相关信息
   */
  saleOrderLogVoList?: { [key: string]: any }[];
  /**
   * 业务员Id
   */
  salesManId?: number;
  /**
   * 业务员名称 --
   */
  salesManIdCaption?: string;
  /**
   * 商家实收
   */
  sellerActualReceiveAmount?: number;
  /**
   * 旗帜
   */
  sellerFlag?: number;
  /**
   * 旗帜kv
   */
  sellerFlagKv?: SellerFlagKvDTO;
  /**
   * 卖家备注
   */
  sellerWords?: string;
  /**
   * 店铺优惠金额
   */
  shopDiscountAmount?: number;
  /**
   * 店铺Id
   */
  shopId?: number;
  /**
   * 店铺图标
   */
  shopLogoUrl?: string;
  /**
   * 店铺名称
   */
  shopName?: string;
  /**
   * 原始交易单号
   */
  sourceExtOriginalId?: string;
  /**
   * 是否拆分
   */
  split?: boolean;
  /**
   * 原始来源
   */
  srcChannel?: number;
  /**
   * 原始来源名称
   */
  srcChannelCaption?: string;
  /**
   * 供应商Id
   */
  supplierId?: number;
  /**
   * 供应商名称
   */
  supplierName?: string;
  /**
   * 同步线上发货状态
   */
  syncDeliveryStatus?: number;
  syncDeliveryFailReason?: string;
  /**
   * 同步线上发货状态名称 --
   */
  syncDeliveryStatusCaption?: string;
  /**
   * 标签中文 按逗号分割
   */
  tag?: string;
  /**
   * 租户Id
   */
  tenantId?: number;
  /**
   * 租户名称
   */
  tenantName?: string;
  /**
   * 重量
   */
  totalWeight?: string;
  /**
   * 街道
   */
  town?: string;
  /**
   * 仓库Id
   */
  warehouseId?: number;
  /**
   * 仓库名称 --
   */
  warehouseName?: string;
  /**渠道code，获取了物流单号才有，映射使用对应的打印组件 */
  waybillChannelNo?: string;
  deliveryLogisticsName?: string;

  logisticsInfo?: {
    label?: string;
    value?: string;
  };

  [property: string]: any;
}

/**打单发货列表，表尾合计响应字段 */
export type SaleOrderDeliveryTotalDataResponse = {
  /** 商家实收 */
  totalSellerActualReceiveAmount: number;
  /** 商品数量 */
  totalGoodsPackageNum: number;
};

/**批量手动发货 */
export type SaleOrderDeliveryBatchManualHandlingParams = {
  itemList?: SaleOrderBatchManualDeliveryItem[];
};

export type SaleOrderBatchManualDeliveryItem = {
  /**
   * 配送方式
   */
  deliveryMethod?: number;
  /**
   * 物流单号
   */
  logisticsNo?: string;
  /**
   * 订单ID
   */
  orderId?: string;
  /**
   * 用户物流ID
   */
  userLogisticsId?: string;
};
