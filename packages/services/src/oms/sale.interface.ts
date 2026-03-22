import type { Dayjs } from 'dayjs';
import type {
  CreateBusinessType,
  DeliveryType,
  GoodsCombineType,
} from '@slt/utils';
import type { IOption } from '@slt/base-ui';

/***地址库 */
/**
 * 地址节点的额外信息
 */
interface AddressExtra {
  level: number;
  addressCode: string;
}

/**
 * 地址节点类型
 */
interface AddressNode {
  /** 地址名称 */
  title: string;
  /** 唯一标识 */
  key: string;
  /** 是否是叶子节点 */
  leaf: boolean;
  /** 层级 1-省 2-市 3-区 4-街道 */
  level: number;
  /** 额外信息 */
  extra: AddressExtra;
  /** 子节点 */
  children?: AddressNode[];
}

/**
 * 完整的地址树类型
 */
export type AddressTree = AddressNode[];

/**
 * SaleOrderRequest
 */
export interface OmsSaleOrderCreateParams {
  /** 业务类型
   */
  businessType?: CreateBusinessType;
  /**
   * 买家留言
   */
  buyerWords?: string;
  /**
   * 手工单创建-业务类型
   */
  createBusinessType?: CreateBusinessType;
  /**
   * 截止发货时间
   */
  deadlineDeliveryTime?: string;
  /**
   * 配送方式
   */
  deliveryMethod?: DeliveryType;
  /**
   * 分销商Id
   */
  distributorId?: string;
  /**
   * 分销商名称
   */
  distributorName?: string;
  /**
   * 异常分类Id
   */
  exceptionId?: string;
  /**
   * 线上交易单号
   */
  extOriginalId?: string;
  /**
   * 物流公司Id
   */
  logisticsId?: string;
  /**
   * 平台商城商品订单Id
   */
  mallOrderDetailId?: string;
  /**
   * 地址请求对象
   */
  receiveAddressRequest?: ReceiveAddressRequest;
  /**
   * 系统备注
   */
  remark?: string;
  /**
   * 商品行项信息
   */
  saleOrderDetailRequests?: Omit<SaleOrderDetailRequest, 'uid' | 'index'>[];
  /**
   * 财务信息
   */
  saleOrderFinanceRequest?: SaleOrderFinanceRequest;
  /**
   * 业务员Id
   */
  salesManId?: string;
  /**
   * 卖家备注
   */
  sellerWords?: string;
  /**
   * 店铺Id
   */
  shopId?: string;
  /**
   * 店铺名称
   */
  shopName?: string;
  /**
   * 订单来源
   */
  srcChannel?: number;
  /**
   * 供应商Id
   */
  supplierId?: string;
  /**
   * 供应商名称
   */
  supplierName?: string;
  /**
   * 租户Id
   */
  tenantId?: string;
  /**
   * 租户名称
   */
  tenantName?: string;
  /**
   * 仓库Id
   */
  warehouseId?: string;
  [property: string]: any;
}

/**
 * 请求
 *
 * FareCalcRequestDTO
 */
export interface OmsSaleOrderCalcFreightParams {
  /**
   * 商品列表
   */
  calcGoodsList?: CalcGoodsInfo[];
  /**
   * 市id
   */
  cityId?: number;
  /**
   * 分销商ID
   */
  distributorId?: number;
  /**
   * 区id
   */
  districtId?: number;
  /**
   * 省id
   */
  provinceId?: number;
  /**
   * 供应商ID
   */
  supplierId?: number;
  [property: string]: any;
}

/**
 * cn.yt.slt.basic.api.dto.FareCalcRequestDTO.CalcGoodsInfo
 *
 * CalcGoodsInfo
 */
export interface CalcGoodsInfo {
  /**
   * 商品ID
   */
  goodsId?: number;
  /**
   * 商品采购金额
   */
  goodsPrice?: number;
  /**
   * 重量
   */
  weight?: number;
  [property: string]: any;
}
/**
 * 地址请求对象
 *
 * ReceiveAddressRequest
 */
export interface ReceiveAddressRequest {
  /**
   * 区
   */
  area: string;
  /**
   * 市
   */
  city: string;
  /**
   * 加密收件人详细地址
   */
  encryptedReceiverAddress?: string;
  /**
   * 加密收件人手机
   */
  encryptedReceiverMobile?: string;
  /**
   * 加密收件人姓名
   */
  encryptedReceiverName?: string;
  /**
   * 末级地址Id
   */
  lastAddressId?: string;
  /**
   * oaid
   */
  oaid?: string;
  /**
   * 省
   */
  province: string;
  /**
   * 详细地址
   */
  receiverAddress?: string;
  /**
   * 收件人信息扩展
   */
  receiverInfoExtJson?: string;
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
   * 系统订单Id
   */
  saleOrderId?: string;
  /**
   * 租户Id
   */
  tenantId?: number;
  /**
   * 租户名称
   */
  tenantName?: string;
  /**
   * 街道
   */
  town: string;
  [property: string]: any;
}

/**
 * cn.yt.slt.oms.provider.controller.sale.request.SaleOrderDetailRequest
 *
 * SaleOrderDetailRequest
 */
export interface SaleOrderDetailRequest {
  id?: string;
  saleOrderDetailId?: string;
  type?: GoodsCombineType;
  /**
   * 规格  件、个 ...
   */
  spec?: string;
  /**
   * 商品数量
   */
  goodsNum?: number;
  /**
   * 商品图片
   */
  goodsPic?: string;

  /**
   * 系统商品id
   */
  goodsId: string;

  /**
   * 系统商品编码
   */
  goodsCode?: string;

  /**
   * 系统商品名称
   */
  goodsName?: string;

  /**
   * 系统skuId
   */
  skuId?: string;

  /**
   * 系统sku编码
   */
  skuCode?: string;
  /**
   * 系统sku名称
   */
  skuName?: string;

  /**
   * 重量
   */
  weight?: number;
  /**
   * 组合品标识 -- 1 普通 2 组合
   */
  combine?: boolean;
  /**
   * 分销单价(供货价、阶梯价) --
   */
  price?: number;

  amount?: number;
  /**
   * 实际金额 --
   */
  goodsAmount?: number;

  /**
   * 原销售单价
   */
  originalPrice?: number;
  /***是否是赠品 */
  giftFlag?: boolean;
  /** 折扣率 */
  discountRate?: number;
  /** 采购价 */
  purchasePrice?: number;
  /** 采购金额 */
  purchaseAmount?: number;
  /** 优惠分摊 */
  discountedAllocationAmount?: number;
  amountExcludeAllocationAmount?: number;
  /** 上级商品id */
  supplierGoodsId?: string;
  /** 上级商品sku id */
  supplierSkuId?: string;
  /** 商品来源spuid 如供应商的id和上面一致 */
  sourceSpuId?: string;
  sourceSkuId?: string;
  extOriginalId?: string;
  /***业务类型 */
  createBusinessType?: CreateBusinessType;
  /***店铺 */
  shopId?: IOption;
  /***仓库 */
  warehouseId?: IOption;
  /***物流 */
  logisticsId?: IOption;
  /** 是否是子商品*/
  isChild?: boolean;
  /** 是否是赠品 */
  isGift?: boolean;
  changedValue?: number;
  /***前端自己生成的uid
   * @description 前端自己生成的uid，用于标识商品的唯一性，在价格策略的时候发送相同的商品到后端可以做区分
   */
  uid: string;
  index?: number;
  /***促销标识,只有是true的才会查询价格策略 */
  promotionFlag?: boolean;
  discount?: number;
  /**1、自发商品、2、代发商品 */
  distributionType?: number;
  /**订单展示方式 */
  orderDisplayType?: number;
  /**商品标签 */
  tagInfoList?: TagInfoListDTO[];
  /**虚拟发货 0-否 1-是 */
  virtualDelivery?: number;
  filed?: string;
  /**达人id */
  talentId?: string;
  /**达人名称 */
  talentName?: string;
  [key: string]: any;
}

export type TagInfoListDTO = {
  /**标签类型 */
  type: number;
  /**标签名称 */
  productTagName: string;
  /**标签id */
  productTagId: string;
};

/**
 * 财务信息
 *
 * SaleOrderFinanceRequest
 */
export interface SaleOrderFinanceRequest {
  /**
   * 本次欠款金额
   */
  debtAmount?: number;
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
 * SaleOrderVO
 */
export interface OmsSaleOrderDetailResult {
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
  exceptionName?: number;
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
  id?: number;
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
   * 剩余发货时间 --
   * 计算公式 快超时是差值大于 等于 0 小于 6 小时  已超时是小于 0
   */
  leftDeliveryTime?: string;
  /**
   * 物流公司Id
   */
  logisticsId?: number;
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
  mallOrderId?: number;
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
  orderMarkList?: number[];
  /**
   * 订单状态
   */
  orderStatus?: number;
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
   * 旗帜
   */
  sellerFlag?: number;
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
  warehouseId?: number;
  /**
   * 仓库名称 --
   */
  warehouseName?: string;
  saleOrderDetailId?: string;
  addressDTO: {
    nodeId: string;
    addressName: string;
    addressCode: string;
    typeCaption: string;
    addressType: number;
    cascadeNodeIdList?: string[];
    treeVOList?: AddressTree;
  };
  [property: string]: any;
}

/**
 * cn.yt.slt.oms.provider.controller.sale.response.SaleOrderDetailVO
 *
 * SaleOrderDetailVO
 */
export interface SaleOrderDetailVO {
  /**
   * 实际金额
   */
  amount?: number;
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
  orderMarkList?: number[];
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
  supplierGoodsId?: string;
  supplierSkuId?: string;
  discountRate?: number;
  goodsAmount?: number;
  [property: string]: any;
}

/**
 * 财务信息
 *
 * SaleOrderFinanceVO
 */
export interface SaleOrderFinanceVO {
  /**
   * 本次欠款金额
   */
  debtAmount?: number;
  /**
   * 优惠后金额
   */
  discountedAmount?: number;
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
export interface SaleOrderInvoiceVO {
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

export interface FareCalcResultDTO {
  fareTemplateId?: number;
  freight?: number;
  goodsId?: number;
}

export type OmsSaleOrderSplitRestoreParams = {
  saleOrderIds: string[];
  /**操作类型: 拆分还原2 合并还原4 */
  operation: number;
};

export type OmsSaleOrderPointMerchantParams = {
  // 1-按订单指定 2-按商品指定
  type: string;
  /**供货商id */
  merchantId?: string;
  saleOrderIds?: string[];
  enableAutoAddDistributionStrategy?: boolean;
  enableAutoAddDistributionSpu?: boolean;
  merchantDetails?: {
    /**供货商id */
    pointedMerchantId: string;
    /**是否自发 */
    selfDelivery: boolean;
    skuNo: string;
    goodsNum: number;
  };
};

/** 验货订单的商品信息 */
export type SaleOrderInspectMatchOrderSkuListDTO = {
  /** 已扫描验货的数量（前端维护） */
  inspectedNum?: number;
  /** 数量 */
  number: number;
  /** 规格id */
  skuId: string;
  /** 商品规格 */
  skuName: string;
  /** 规格编码 */
  skuNo: string;
  /** 商品名称 */
  spuName: string;
  /** 商品编码 */
  spuNo: string;
  /** 商品图片链接 */
  skuImgUlr?: string;
};

/** 验货-根据物流单号匹配订单 */
export type SaleOrderInspectMatchOrderDTO = {
  /** 买家留言 */
  buyerWords?: string;
  /** 线上交易单号 */
  extOriginalId?: string;
  /** 物流公司名称 */
  logisticsName?: string;
  /** 物流单号 */
  logisticsNo?: string;
  /** 订单id */
  saleOrderId?: string;
  /** 交易单号 */
  saleOrderNo?: string;
  /** 卖家备注 */
  sellerWords?: string;
  /** 店铺名称 */
  shopName?: string;
  /** 店铺平台logo */
  shopLogoUrl?: string;
  /** 订单商品总数量 */
  totalNum?: number;
  /** 商品明细 */
  skuList?: SaleOrderInspectMatchOrderSkuListDTO[];
};

export type SaleOrderSettleLogisticsCheckPageParams = {
  /** 内部单号集合 */
  saleOrderIdList?: string[];
  /** 省 */
  provinceLike?: string;
  /** 市 */
  cityLike?: string;
  /** 区 */
  areaLike?: string;
  /** 业务类型 */
  businessTypeList?: string[];
  /** 分销商 */
  distributorIdList?: string[];
  /** 物流公司 */
  logisticsIdList?: string[];
  /** 单条物流单号【模糊查询】 */
  logisticsNo?: string;
  /** 单条物流单号【精确查询】 */
  logisticsNoEqual?: string;
  /** 物流单号(批量) */
  logisticsNoList?: string[];
  /** 截止发货结束时间 */
  deliveryTimeEnd?: string;
  /** 截止发货开始时间 */
  deliveryTimeStart?: string;
  /** 支付结束时间 */
  payTimeEnd?: string;
  /** 支付开始时间 */
  payTimeStart?: string;
  /** 账单导入结束时间 */
  importTimeEnd?: string;
  /** 账单导入开始时间 */
  importTimeStart?: string;
  /** 截止发货时间 */
  deliveryTime?: [Dayjs, Dayjs];
  /** 支付时间 */
  payTime?: [Dayjs, Dayjs];
  /** 账单导入时间 */
  importTime?: [Dayjs, Dayjs];
  /** 店铺id集合 */
  shopIdList?: string[];
  /** 结算状态 0-未结算 1-已结算 */
  settleStatus?: number;
  /** 仓库 */
  warehouseIdList?: string[];
};

export type SaleOrderLogisticsSettleConfirmParams = {
  /** 付款账户 */
  settleAccountId: string;
  /** 结算方式 */
  settlementType?: string;
  /** 备注 */
  settleRemark?: string;
  /** 单据日期 */
  billDate?: string;
} & SaleOrderSettleLogisticsCheckPageParams;

export type SaleOrderSettleLogisticsDTO = {
  id?: string;
  /** 结算状态 0-未结算 1-已结算 */
  settleStatus?: string;
  /** 结算状态 */
  settleStatusValue?: string;
  /** 仓库Id */
  warehouseId?: number;
  /** 仓库名称 */
  warehouseName?: string;
  /** 物流公司Id */
  logisticsId?: number;
  /** 物流公司名称 */
  logisticsName?: string;
  /** 物流单号 */
  logisticsNo?: string;
  /** 发货时间 */
  deliveryTime?: string;
  /** 店铺Id */
  shopId?: number;
  /** 店铺名称 */
  shopName?: string;
  /** 分销商Id */
  distributorId?: number;
  /** 分销商名称 */
  distributorName?: string;
  /** 原始订单Id */
  mallOrderId?: number;
  /** 内部订单号 */
  saleOrderId?: string;
  /** 线上交易单号 */
  extOriginalId?: string;
  /** 支付时间 */
  payTime?: string;
  /** 省 */
  province?: string;
  /** 市 */
  city?: string;
  /** 区 */
  area?: string;
  /** 详细地址 */
  receiverAddress?: string;
  /** 商品件数 */
  goodsPackageNum?: number;
  /** 导入重量 */
  importWeight?: string;
  /** 结算重量，单位kg */
  settleWeight?: string;
  /** 预估重量 */
  totalWeight?: string;
  /** 称重重量 */
  weighWeight?: string;
  /** 运费收入 */
  postAmount?: number;
  /** 导入运费 */
  importPostAmount?: string;
  /** 称重运费 */
  weighPostAmount?: string;
  /** 结算运费 */
  settlePostAmount?: string;
  /** 账单导入时间 */
  importTime?: string;
  /** 费用单id */
  incomeBillId?: string;
  /** 费用单号 */
  incomeBillNo?: string;
};

export type SaleOrderSettleLogisticsCheckUpdateParams = {
  /** 交易单id */
  id: string;
  /** 结算运费 */
  settlePostAmount?: string | number;
  /** 结算重量 */
  settleWeight?: string | number;
};

export type SaleOrderSettleLogisticsCheckSettleSumDTO = {
  /** 结算订单数量 */
  totalNum: number;
  /** 结算总金额 */
  totalAmount: string;
  /** 物流公司 */
  logisticsName: string;
};

export type SaleOrderDeliveryScanDTO = {
  /** 发货时间 */
  deliveryTime?: string;
  /** 物流公司id */
  logisticsId?: number;
  /** 物流公司名称 */
  logisticsName?: string;
  /** 物流单号 */
  logisticsNo?: string;
  /** 付款时间 */
  payTime?: string;
  /** 订单id 即内部交易单号 */
  saleOrderId?: number;
};

export type SaleOrderImportParams = {
  /** 文件名称 */
  fileName: string;
  /** 文件大小 */
  fileSize: number;
  /** 文件上传到oss返回的地址 */
  fileUrl: string;
};

export type OmsSaleOrderQuerySaleStockDTO = {
  /**订单商品id */
  saleOrderDetailId: string;
  /**可用库存 */
  saleInventoryNum: number;
};
