/**系统订单列表、以及列表相关操作 */
import type { CommonRecord } from '@slt/base-utils';

/**系统订单列表查询 */
export interface SaleOrderPageQueryParams {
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
  deliveryType?: number;
  /**
   * 分销商
   */
  distributorIdList?: string[];
  /**
   * 异常分类名称集合
   */
  exceptionIdList?: string[];
  /**
   * 排除旗帜
   */
  excludeSellerFlagList?: string[];
  /**
   * 排除商品规格编码
   */
  excludeSkuCodeList?: string[];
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
  orderStatusList?: string[];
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
   * 物流公司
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
}

/**系统订单列表数据 */

export interface SaleOrderPageDTO {
  /**
   * 地址信息DTO
   */
  addressDTO?: AddressDTO;
  /**
   * 区
   */
  area?: string;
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
   * 发货时间 --
   */
  deliveryTime?: string;
  /**
   * 平台、分销商ERP 指定物流名称
   */
  designatedLogisticsName?: string;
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
  logisticsNo?: number;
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
   * 下单时间 --
   */
  orderCreateTime?: string;
  /**
   * 订单标记集合 todo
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
   * 支付时间 --
   */
  payTime?: string;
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
   * 商品行项信息
   */
  saleOrderDetailVoList?: SaleOrderGoodsDetailVO[];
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
  /**
   * 同步线上发货状态名称 --
   */
  syncDeliveryStatusCaption?: string;
  /** 同步线上发货状态名称  */
  syncDeliveryFailReason?: string;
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
   * 重量 --
   */
  totalWeight?: string;
  /**
   * 街道
   */
  town?: string;
  /**
   * 仓库Id
   */
  warehouseId?: string;
  /**
   * 仓库名称 --
   */
  warehouseName?: string;
  platformContactLogUrl?: string;
  /**发货物流名称 */
  deliveryLogisticsName?: string;
  /**发货物流id */
  deliveryLogisticsId?: string;
  plainOrderFlag?: boolean;
  /**订单业务类型 */
  businessType: number;
  [property: string]: any;
  /** 供分销备注图片*/
  tenantMarkPic?: string[];
  /** 供分销备注内容*/
  tenantMarkContent?: string;
}

/**单独处理列表，表尾合计响应结果 */
export type SaleOrderTotalDataResponse = {
  /** 运费收入 */
  totalPostAmount: number;
  /** 店铺优惠 */
  totalShopDiscountAmount: number;
  /** 买家实付 */
  totalPayAmount: number;
  /** 商家实收 */
  totalSellerActualReceiveAmount: number;
  /** 采购货款 */
  totalPurchaseRealPayAmount: number;
  /** 运费成本 */
  totalUserPostAmount: number;
  /** 采购金额 */
  totalPurchasePayAmount: number;
  /** 商品数量 */
  totalGoodsPackageNum: number;
};

/**旗帜 */
export interface SellerFlagKvDTO {
  key?: string;
  value?: string;
}

/**
 * 地址信息DTO
 *
 * AddressDTO
 */
export interface AddressDTO {
  addressCode?: string;
  addressName?: string;
  addressType?: number;
  cascadeNodeIdList?: number[];
  nodeId?: number;
  treeVOList?: TreeVO[];
  typeCaption?: string;
  [property: string]: any;
}

/**
 * cn.yt.common.core.domain.TreeVO
 *
 * TreeVO
 */
interface TreeVO {
  children?: TreeVO[];
  key?: string;
  leaf?: boolean;
  level?: number;
  title?: string;
  [property: string]: any;
}

/**
 * cn.yt.slt.oms.provider.controller.sale.response.SaleOrderGoodsDetailVO
 *
 * SaleOrderGoodsDetailVO
 */
export interface SaleOrderGoodsDetailVO {
  /**
   * 商城扣费
   */
  changeAmount?: number;
  /**
   * 组合品标识
   */
  combine?: boolean;
  /**
   * 截止发货时间
   */
  deadlineDeliveryTime?: string;
  /**
   * 商品优惠金额
   */
  discountAmount?: number;
  /**
   * 整单优惠分摊
   */
  discountedAllocationAmount?: number;
  /**
   * 赠品标记
   */
  giftFlag?: boolean;
  /**
   * 实际金额
   */
  goodsAmount?: number;
  /**
   * 系统商品编码
   */
  goodsCode?: string;
  /**
   * 系统商品id
   */
  goodsId?: number;
  /**
   * 系统商品名称
   */
  goodsName?: string;
  /**
   * 商品数量
   */
  goodsNum?: number;
  /**
   * 商品图片
   */
  goodsPic?: string;
  /**
   * 商品规格
   */
  goodsSpec?: string;
  /**
   * 主键
   */
  id?: number;
  /**
   * 商品订单标记集合  目前只有预售、已终止 标志
   */
  orderMarkList?: any[];
  /**
   * 原销售单价
   */
  originalPrice?: number;
  /**
   * 付款时间
   */
  payTime?: string;
  /**
   * 平台商品编码
   */
  platformGoodsCode?: string;
  /**
   * 平台商品Id
   */
  platformGoodsId?: string;
  /**
   * 平台商品名称
   */
  platformGoodsName?: string;
  /**
   * 线上子订单状态
   */
  platformOrderStatus?: number;
  /**
   * 线上子订单状态名称
   */
  platformOrderStatusCaption?: string;
  /**
   * 平台sku编码
   */
  platformSkuCode?: string;
  /**
   * 平台skuId
   */
  platformSkuId?: string;
  /**
   * 平台sku名称
   */
  platformSkuName?: string;
  /**
   * 分销单价(供货价、阶梯价)
   */
  price?: number;
  /**
   * 采购金额
   */
  purchaseAmount?: number;
  /**
   * 采购单价
   */
  purchasePrice?: number;
  /**
   * 退款状态
   */
  refundStatus?: number;
  /**
   * 退款状态名称
   */
  refundStatusCaption?: string;
  /**
   * 系统订单Id
   */
  saleOrderId?: number;
  /**
   * 系统sku编码
   */
  skuCode?: string;
  /**
   * 系统skuId
   */
  skuId?: number;
  /**
   * 系统sku名称
   */
  skuName?: string;
  /**
   * 状态
   */
  status?: boolean;
  /**
   * 供应商Id
   */
  supplierId?: string;
  /**
   * 供应商名称
   */
  supplierName?: string;
  /**
   * 分销单价(供货价、阶梯价)
   */
  weight?: number;
}

/**
 * 财务信息
 *
 * SaleOrderFinanceVO
 */
interface SaleOrderFinanceVO {
  /**
   * 本次欠款金额
   */
  debtAmount?: number;
  /**
   * 主键
   */
  id?: number;
  /**
   * 剩余应付金额
   */
  leftPayAmount?: number;
  /**
   * 付款账户Id
   */
  payAccountId?: number;
  /**
   * 付款账户名称
   */
  payAccountName?: string;
  /**
   * 付款结算方式
   */
  paySettleType?: number;
  /**
   * 平台优惠金额 - 整单
   */
  platformDiscountAmount?: number;
  /**
   * 运费收入金额
   */
  postAmount?: number;
  /**
   * 采购应付金额
   */
  purchasePayAmount?: number;
  /**
   * 采购实付金额
   */
  purchaseRealPayAmount?: number;
  /**
   * 收款账户
   */
  receiveAccountId?: number;
  /**
   * 收款账户名称
   */
  receiveAccountName?: string;
  /**
   * 收款金额
   */
  receiveAmount?: number;
  /**
   * 收款结算方式
   */
  receiveSettleType?: number;
  /**
   * 系统订单Id
   */
  saleOrderId?: number;
  /**
   * 店铺优惠金额 - 整单
   */
  shopDiscountAmount?: number;
  /**
   * 应收合计金额
   */
  totalReceiveAmount?: number;
  /**
   * 使用预付款
   */
  usePrePayAmount?: number;
  /**
   * 使用预收款
   */
  usePreReceiveAmount?: number;
  /**
   * 运费成本金额
   */
  userPostAmount?: number;
  /**
   * 整单优惠
   */
  wholeDiscountAmount?: number;
  [property: string]: any;
}

/**
 * 发票信息
 *
 * SaleOrderInvoiceVO
 */
interface SaleOrderInvoiceVO {
  /**
   * 银行账号
   */
  bankAccount?: string;
  /**
   * 联系电话
   */
  contactTel?: string;
  /**
   * 开户银行
   */
  depositBank?: string;
  /**
   * 主键
   */
  id?: number;
  /**
   * 发票金额
   */
  invoiceAmount?: number;
  /**
   * 发票税号
   */
  invoiceTaxNo?: string;
  /**
   * 发票抬头
   */
  invoiceTitle?: string;
  /**
   * 发票类型
   */
  invoiceType?: number;
  /**
   * 注册地址
   */
  registerAddress?: string;
  /**
   * 内部商城订单Id
   */
  saleOrderId?: number;
  [property: string]: any;
}

/**系统订单-关联商品列表 */
export interface SaleOrderGoodsDetailDTO {
  /**
   * 商城扣费
   */
  changeAmount?: number;
  /**
   * 组合品标识
   */
  combine?: boolean;
  /**
   * 截止发货时间
   */
  deadlineDeliveryTime?: string;
  /**
   * 商品优惠金额
   */
  discountAmount?: number;
  /**
   * 整单优惠分摊
   */
  discountedAllocationAmount?: number;
  /**
   * 赠品标记
   */
  giftFlag?: boolean;
  /**
   * 实际金额
   */
  goodsAmount?: number;
  /**
   * 系统商品编码
   */
  goodsCode?: string;
  /**
   * 系统商品id
   */
  goodsId?: string;
  /**
   * 系统商品名称
   */
  goodsName?: string;
  /**
   * 商品数量
   */
  goodsNum?: number;
  /**
   * 商品图片
   */
  goodsPic?: string;
  /**
   * 商品规格
   */
  goodsSpec?: string;
  /**
   * 主键
   */
  id: string;
  /**
   * 商品订单标记集合  目前只有预售、已终止 标志
   */
  orderMarkList?: any[];
  /**
   * 原销售单价
   */
  originalPrice?: number;
  /**
   * 付款时间
   */
  payTime?: string;
  /**
   * 平台商品编码
   */
  platformGoodsCode?: string;
  /**
   * 平台商品Id
   */
  platformGoodsId?: string;
  /**
   * 平台商品名称
   */
  platformGoodsName?: string;
  /**
   * 线上子订单状态
   */
  platformOrderStatus?: number;
  /**
   * 线上子订单状态名称
   */
  platformOrderStatusCaption?: string;
  /**
   * 平台sku编码
   */
  platformSkuCode?: string;
  /**
   * 平台skuId
   */
  platformSkuId?: string;
  /**
   * 平台sku名称
   */
  platformSkuName?: string;
  /**
   * 分销单价(供货价、阶梯价)
   */
  price?: number;
  /**
   * 采购金额
   */
  purchaseAmount?: number;
  /**
   * 采购单价
   */
  purchasePrice?: number;
  /**
   * 退款状态
   */
  refundStatus?: number;
  /**
   * 退款状态名称
   */
  refundStatusCaption?: string;
  /**
   * 系统订单Id
   */
  saleOrderId?: string;
  /**
   * 系统sku编码
   */
  skuCode?: string;
  /**
   * 系统skuId
   */
  skuId?: number;
  /**
   * 系统sku名称
   */
  skuName?: string;
  /**
   * 状态
   */
  status?: boolean;
  /**
   * 供应商Id
   */
  supplierId?: string;
  /**
   * 供应商名称
   */
  supplierName?: string;
  /**
   * 分销单价(供货价、阶梯价)
   */
  weight?: number;
  /**未匹配系统商品 */
  goodsNotMatchFlag?: boolean;
  /**可销库存 */
  saleInventoryNum?: number;
  [property: string]: any;
}

/**
 * cn.yt.common.core.domain.KeyValue
 *
 * OrderMarkVO
 */
export interface OrderMarkVO {
  /**
   * tips
   */
  hoverTips?: string;
  /**
   * icon 移入tips
   */
  iconTips?: string;
  /**
   * 标记名称
   */
  markName?: string;
  /**
   * 标记rgb
   */
  showRGB?: string;
  [property: string]: any;
}

export type OmsSaleOrderFlagModifyParams = {
  /**
   * true为追加，false为覆盖
   */
  append: boolean | number;
  /**
   * 订单id数组，string类型
   */
  ids: string[];
  /**
   * 卖家备注信息，不传则为不修改
   */
  remark?: string;
  /**
   * 旗帜：不传则为不修改 (0, 灰色),(1, 红色),(2, 黄色),(3, 绿色),(4, 蓝色),(5, 紫色),(6, 橙色),(7, 浅蓝),(8, 浅粉),(9,
   * 深绿),(10, 桃红);
   */
  sellerFlag?: number;
};

export type OmsSaleOrderSplitParams = {
  saleOrderId?: string;
  /**
   * 用户选择的订单策略id，用户选择的订单策略id
   */
  orderStrategySplitId?: string;
  saleOrderSplitDetails?: SaleOrderSplitDetailsDTO[];
  /**
   * 订单查询条件-使用订单分页的查询条件传参数即可
   */
  saleOrderPageQuery?: CommonRecord;
};

export type SaleOrderSplitDetailsDTO = {
  saleOrderDetailId?: string;
  actualSplitNumber?: number;
  group?: number;
};

/**
 * TenantBusinessConfigQuery
 */
export type SalesOrderGetConfigRequestParams = {
  confKey?: string;
  confValue?: string;
  group: number;
  id?: number;
  keyList?: string[];
  tenantId?: number;
  [property: string]: any;
};
/**
 * SalesOrderSetConfigRequestParams
 */
export type SalesOrderSetConfigRequestParams = {
  group: number;
  interceptLosses?: number;
  interceptLossesAmount?: number | string;
  mallOrderTransfer?: number;
  [property: string]: any;
};

export type SalesOrderConfigRequestResponse = {
  interceptLosses: number;
  interceptLossesAmount: string;
  mallOrderTransfer?: number;
  afterSaleAutoPush?: boolean;
  afterSaleProxyDeliveryAutoPush?: boolean;
  afterSaleGenSaleNode?: number;
  afterSaleRefundAutoAudit?: boolean;
  afterSaleRefundCompletedAutoConfirm?: boolean;
  afterAmountCanGreaterThanOrderAmount?: boolean;
};

export type OmsSaleOrderMergeParams = {
  saleOrderIds?: string[];
  /**是否智能合并订单 */
  intelligence: boolean;
};

export type OmsSaleOrderUpdateDeliveryMethodParams = {
  saleOrderIdList: string[];
  /**配送方式 */
  deliveryMethod: number;
  /**物流公司。配送方式为'物流'时必填 */
  logisticsId?: string;
};

/**订单枚举 */
export type OmsSaleOrderEnumsDTO = {
  [key: string]: { key: string; value: string }[];
};

export type OmsOrderBatchGoodsChangeParams = {
  /**订单id */
  saleOrderIdList?: string[];
  /**当前查询条件 */
  query?: CommonRecord;
  /**1：按系统规格编码、2：按店铺规格ID */
  batchModifiedGoodsType: number;
  /**店铺规格id */
  originalPlatformSkuId?: string;
  /**新规格编码 */
  currentSkuCode?: string;
  /**新规格id */
  currentSkuIdList?: string[];
};

export type SaleOrderNotMatchGoodsPageParams = {
  /**
   * 店铺商品Id
   */
  platformGoodsId?: string;

  /**
   * 店铺商品编码
   */
  platformGoodsCode?: string;

  /**
   * 店铺规格Id
   */
  platformSkuId?: string;

  /**
   * 店铺规格编码
   */
  platformSkuCode?: string;

  /**
   * 店铺商品名称
   */
  platformGoodsName?: string;

  /**
   * 订单关联数量排序 1 倒序 2 正序
   */
  orderDesc?: number;
  page?: number;
  pageSize?: number;
};

export type SaleOrderNotMatchGoodsPageDTO = {
  /**
   * 店铺商品图片
   */
  goodsPic?: string;
  /**
   * 关联订单条数
   */
  orderCount?: number;
  /**
   * 店铺商品编码
   */
  platformGoodsCode?: string;
  /**
   * 店铺商品Id
   */
  platformGoodsId: string;
  /**
   * 店铺商品名称
   */
  platformGoodsName?: string;
  /**
   * 店铺商品编码
   */
  platformSkuCode?: string;
  /**
   * 店铺规格Id
   */
  platformSkuId: string;
  /**
   * 店铺商品规格
   */
  platformSkuName?: string;
  /**
   * 店铺Id
   */
  shopId: number;
  /**
   * 店铺名称
   */
  shopName?: string;
};

export type SaleOrderNotMatchGoodsBindParams = {
  /**规格id */
  skuId: string;
  /**店铺id */
  shopId: number;
  /**平台规格id */
  platformSkuId: string;
  /**平台商品id */
  platformGoodsId: string;
};

export type SaleOrderNotMatchGoodsGenerateParams = {
  /**店铺id */
  shopId: number;
  /**平台规格id */
  platformSkuId: string;
  /**平台商品id */
  platformGoodsId: string;
};

export type SaleOrderListDetailParams = {
  /**订单id */
  saleOrderId: string;
  /**仓库id */
  warehouseId?: string;
  /**移除重复明细-1：移除、2：不移除 */
  removeDuplicateDetail?: number;
};

export type SaleOrderWarehouseStockDTO = {
  warehouseId: string;
  warehouseName: string;
  /**1:全部有货、2：部分有货、3：全部缺货 */
  warehouseLack: number;
};

export type SaleOrderStatusCountDTO = {
  /**订单状态 */
  orderStatus: number;
  /**数量 */
  count: number;
};

export type SaleOrderExceptionCountDTO = {
  /**异常状态 */
  exceptionId: string;
  /**数量 */
  exceptionCount: number;
};

export type SaleOrderGoodsMarkVirtualDeliveryParams = {
  saleOrderId: string;
  saleOrderDetailId: string;
};

export type SaleOrderBatchMarkVirtualDeliveryParams = {
  skuIdList: string[];
  saleOrderIdList?: string[];
  query?: CommonRecord;
};

export type SaleOrderLogisticsCompanyListForFareCostDTO = {
  /**物流公司id */
  logisticsId: string;
  /**物流公司名称 */
  logisticsName: string;
  /**运费模板id */
  fareTemplateId: string;
  /**运费 */
  freight: number;
};
export type SaleOrderLogisticsTraceListDTO = {
  /**
   * 物流公司编码
   */
  logisticsCompanyCode?: string;
  /**
   * 物流公司名称
   */
  logisticsCompanyName?: string;
  /**
   * 物流编码
   */
  logisticsNo?: string;
  /**发货时间 */
  deliveryTime?: string;
  /**物流轨迹 */
  packageTracks?: PackageTracks[];
  /**包裹最新状态 */
  traceState?: number;
  /**前端生成唯一key */
  key: string;
  label: string;
};

export interface PackageTracks {
  /**
   * 删除标识
   */
  delete?: boolean;
  /**
   * 线上交易单号
   */
  extOriginalId?: string;
  /**
   * 创建时间
   */
  gmtCreate?: string;
  /**
   * 修改时间
   */
  gmtModified?: string;
  /**
   * 主键ID
   */
  id?: number;
  /**
   * 物流公司编码
   */
  logisticsCompanyCode?: string;
  /**
   * 物流公司名称
   */
  logisticsCompanyName?: string;
  /**
   * 物流编码
   */
  logisticsNo?: string;
  /**
   * 平台类型
   */
  platformType?: number;
  /**
   * 轨迹内容
   */
  traceContent?: string;
  /**
   * 状态
   */
  traceState?: number;
  /**
   * 轨迹时间
   */
  traceTime?: string;
}

export type OmsSaleOrderReissueCheckParams = {
  saleOrderIdList: string[];
  /**是否退款成功的商品也参与补发 */
  refundSucParticipate: boolean;
};

export type OmsOrderBatchFormulaGoodsChangeParams = {
  /**订单id */
  saleOrderIdList?: string[];
  /**当前查询条件 */
  query?: CommonRecord;
  /**公式id */
  formulaKey: string;
};
