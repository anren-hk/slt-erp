/***订单 */

import type { CommonRecord } from '@slt/base-utils';
import type {
  AfterSalesBusinessType,
  OrderBillBusinessType,
  SupplierAfterSaleStatusEnum,
  SupplierRefundStatusEnum,
} from '@slt/utils';
import type { IOption } from '@slt/base-ui';

export enum AfterSaleViewModeEnum {
  我的视角 = 1,
  供分视角 = 2,
}

export enum AfterSaleOrderApplyPlatformEnum {
  同意仅退款 = 1,
  同意买家退货 = 2,
  同意买家换货 = 3,
  买家已退货同意退款 = 4,
}

/**
 * MapListSelectInputVO
 */
export interface OmsAfterSaleMapListSelectInputVO {
  key?: OmsAfterSaleMapListSelectInputVOKey[];
  afterSaleStatusEnum?: IOption[];
  afterSaleTypeEnum?: IOption[];
  detailAfterSaleTypeEnum?: IOption[];
  erpPushStatusEnum?: IOption[];
  genBillStatusEnum?: IOption[];
  leftProcessQueryEnum?: IOption[];
  mallAfterSaleStatusEnum?: IOption[];
  refundExceptionEnum?: IOption[];
  refundReasonEnum?: IOption[];
  refundStatusEnum?: IOption[];
  srcChannelEnum?: IOption[];
  submitSupplier?: number | string;
  afterSaleStatus?: number;
  afterSaleType?: number;
  returnStatus?: number;
  businessType: OrderBillBusinessType;
  mallAfterSaleTypeEnum: IOption[];
}

/***售后单列表，表尾合计数据 */
export type AfterSaleOrderTotalDataResponse = {
  /** 实退金额 */
  totalRefundRealAmount: number;
  /** 退运费金额 */
  totalRefundPostAmount: number;
};
/**
 * 订单下载类型枚举
 */
export enum OrderDownloadType {
  Shop = 1, // 店铺
  OrderNumber = 2, // 单号
}

export enum StrategyConditionTypeEnum {
  shopIds = '1',
  singleRefundLimit = '2',
  refundReason = '3',
  receiveStatus = '4',
}

/**
 * key
 */
export interface OmsAfterSaleMapListSelectInputVOKey {
  extra?: string;
  key?: string;
  value?: string;
  [property: string]: any;
}

export interface AfterSalesOrderMarkVO {
  /**标记名称 */
  markName: string;
  /**问号提示文案 */
  iconTips?: string;
  /**鼠标移入提示文案 */
  hoverTips?: string;
  /**标签颜色 */
  showRGB: string;
  [property: string]: any;
}

/**
 * AfterSaleOrderRequest
 */
export interface AfterSaleOrderCreateUpdateRequest {
  /**
   * 系统售后类型
   */
  afterSaleType: number;
  /**
   * 区
   */
  area?: string;
  /**
   * 买家售后留言
   */
  buyerRefundWords?: string;
  /**
   * 市
   */
  city?: string;
  /**
   * 创建人Id
   */
  createUserId?: number;
  /**
   * 收件人地址末级地址Id
   */
  lastAddressId?: any;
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
   * 售后原因
   */
  refundReason?: string | number;
  /**
   * 退库仓库Id
   */
  refundWarehouseId?: string | Record<string, any>;
  /**
   * 售后备注
   */
  remark?: string;
  /**
   * 退货物流公司
   */
  returnLogisticsName?: string;
  /**
   * 退货物流单号
   */
  returnLogisticsNo?: string | Record<string, any>;
  /**
   * 退货状态
   */
  returnStatus?: number;
  /**
   * 售后单明细请求
   */
  saleOrderDetailRequestList?: AfterSaleOrderCreateUpdateDetailRequest[];
  /**
   * 销售订单Id
   */
  saleOrderId?: string;
  /**
   * 订单来源
   */
  srcChannel?: string;
  /**
   * 租户Id
   */
  tenantId?: string;
  /**
   * 租户名称
   */
  tenantName?: string;
  /**
   * 镇
   */
  town?: string;
  businessType?: string;
  shopLogoUrl?: string;
  shopLogoName?: string;
  supplierName?: string;
  [property: string]: any;
}

/**
 * cn.yt.slt.oms.provider.controller.sale.request.AfterSaleOrderDetailRequest
 *
 * AfterSaleOrderDetailRequest
 */
export interface AfterSaleOrderCreateUpdateDetailRequest {
  uid?: string;
  changeOriginalSaleOrderDetailId?: string;
  /**
   * 售后金额
   */
  amount?: number;
  /**
   * 申请数量
   */
  applyNum?: number;
  /**
   * 组合品标识
   */
  combine?: boolean;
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
  goodsId?: string;
  /**
   * 系统商品名称
   */
  goodsName?: string;
  /**
   * 商品图片
   */
  goodsPic?: string;
  /**
   * 售后单价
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
   * 应退金额
   */
  refundAmount?: number;
  /**
   * 售后数量
   */
  refundNum?: number;
  /**
   * 售后类型
   */
  refundType?: AfterSalesBusinessType;
  /**
   * 原销售单价
   */
  salePrice?: number;
  /**
   * 系统sku编码
   */
  skuCode?: string;
  /**
   * 系统skuId
   */
  skuId?: string;
  /**
   * 系统sku名称
   */
  skuName?: string;
  /**
   * 租户Id
   */
  tenantId?: number;
  /**
   * 租户名称
   */
  tenantName?: string;
  afterSaleType?: AfterSalesBusinessType;
  id: string;
  discount?: number;
  billId?: string;
  standardPrice?: number;
  goodsNum?: number;
  totalAmount?: number;

  saleOrderDetailId?: string;

  orderMarkList?: AfterSalesOrderMarkVO[];

  /**
   * 换货组ID - 用于关联同一次换货操作的退货和换货记录
   */
  exchangeGroupId?: string;
  /**
   * 关联商品ID - 换货时关联的退货商品ID
   */
  relatedItemId?: string;
  /**
   * 是否为换货组的主记录（退货记录）
   */
  isExchangeMain?: boolean;
  /**
   * 商品定价
   */
  pricingPrice?: number;
  /**
   * 供应商ID
   */
  supplierId?: string;
  /**
   * 已申请售后数量
   */
  hasAfterApplyNum?: number;
  isNeedGetPriceStrategy?: boolean;
  /**
   * 原始商品信息 - 用于补发更换商品后的售后类型切换恢复
   */
  originalGoodsInfo?: {
    goodsId?: string;
    goodsName?: string;
    goodsCode?: string;
    goodsPic?: string;
    skuId?: number;
    skuCode?: string;
    skuName?: string;
    pricingPrice?: number;
    /**
     * 原始明细ID - 用于精确映射原始商品与更换后商品的关系
     */
    originalDetailId?: string;
  };
  /**虚拟发货 0-否 1-是 */
  virtualDelivery?: number;

  [property: string]: any;
}

/**
 * AfterSaleOrderVO
 */
export interface AfterSaleOrderDetailDTO {
  /**
   * 线上售后订单号
   */
  afterExtOriginalId?: string;
  /**
   * 销售退货单号
   */
  afterSaleOrderBillNo?: string;
  /**
   * 售后单状态
   */
  afterSaleStatus?: number;
  /**
   * 售后单状态名称
   */
  afterSaleStatusCaption?: string;
  /**
   * 系统售后类型
   */
  afterSaleType: AfterSalesBusinessType;
  /**
   * 系统售后类型名称
   */
  afterSaleTypeCaption: string;
  /***物流公司id */
  logisticsId?: string;
  logisticsName?: string;
  tag?: string;
  /**
   * 区
   */
  area?: string;
  /**
   * 业务类型
   */
  businessType: OrderBillBusinessType;
  /**
   * 买家账号
   */
  buyerNick?: string;
  /**
   * 买家账号logo
   */
  buyerNickLogoUrl?: string;
  /**
   * 市
   */
  city?: string;
  /**
   * 确认收货时间
   */
  confirmReceiptTime?: string;
  /**
   * 确认收货人Id
   */
  confirmReceiptUserId?: number;
  /**
   * 确认收货人名称
   */
  confirmReceiptUserName?: string;
  /**
   * 审核时间
   */
  confirmTime?: string;
  /**
   * 审核用户Id
   */
  confirmUserId?: number;
  /**
   * 审核用户名称
   */
  confirmUserName?: string;
  /**
   * 创建人Id
   */
  createUserId?: number;
  /**
   * 创建人名称
   */
  createUserName?: string;
  /**
   * 截止发货时间标识 1 已超时 2 快超时 3 其他
   */
  deadlineProcessFlag?: number;
  /**
   * 截止处理时间
   */
  deadlineProcessTime?: string;
  /**
   * 明细集合
   */
  detailVOList?: AfterSaleOrderDetailVO[];
  /**
   * 分销商基础资料Id
   */
  distributorId?: number;
  /**
   * 分销商名称
   */
  distributorName?: string;
  /**
   * 线上销售订单号
   */
  extOriginalId?: string;
  /**
   * 极速推单
   */
  fastPush?: boolean;
  /**
   * 生成退货单
   */
  genBillStatus?: number;
  /**
   * 生成退货单
   */
  genBillStatusCaption?: string;
  /**
   * 申请时间
   */
  gmtCreate?: string;
  /**
   * 售后单内部单号
   */
  id?: string;
  /**
   * 收件人地址末级地址Id
   */
  lastAddressId?: number;
  /**
   * 剩余处理时间
   * 计算公式 快超时是差值大于 等于 0 小于 6 小时  已超时是小于 0
   */
  leftProcessTime?: string;
  /**
   * 线上售后单状态
   */
  mallAfterSaleStatus?: number;
  /**
   * 线上售后单状态名称
   */
  mallAfterSaleStatusCaption?: string;
  /**
   * 线上售后类型
   */
  mallAfterSaleType?: number;
  /**
   * 线上售后类型名称
   */
  mallAfterSaleTypeCaption?: string;
  /**
   * 售后单标记
   */
  orderMarkList: AfterSaleOrderMarkVO[];
  /**
   * 下单时间
   */
  originalSaleCreateTime?: string;
  /**
   * 原发货物流公司
   */
  originalSaleDeliveryLogisticsId?: number;
  /**
   * 原发货物流公司名称
   */
  originalSaleDeliveryLogisticsName?: string;
  /**
   * 发货时间
   */
  originalSaleDeliveryTime?: string;
  /**
   * 原发货物流单号
   */
  originalSaleLogisticsNo?: string;
  /**
   * 付款时间
   */
  originalSalePayTime?: string;
  /**
   * 原销售卖家备注
   */
  originalSaleRemark?: string;
  /**
   * 原销售订单状态
   */
  originalSaleStatusCaption?: string;
  /**
   * 原销售订单标签
   */
  originalSaleTagList?: string[];
  /**
   * 原销售订单仓库
   */
  originalSaleWarehouseId?: number;
  /**
   * 原销售订单仓库名称
   */
  originalSaleWarehouseName?: string;
  /**
   * 省
   */
  province?: string;
  /**
   * 推送云仓状态
   */
  pushErpStatus?: number;
  /**
   * 推送云仓状态名称
   */
  pushErpStatusCaption?: string;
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
   * 应退金额
   */
  refundAmount?: number;
  /**
   * 售后异常名称
   */
  refundExceptionCaption?: string;
  /**
   * 售后异常
   */
  refundExceptionId?: number;
  /**
   * 退运费金额
   */
  refundPostAmount?: number;
  /**
   * 实退金额
   */
  refundRealAmount?: number;
  /**
   * 售后原因
   */
  refundReason?: string;
  /**
   * 退款状态
   */
  refundStatus?: SupplierRefundStatusEnum;
  /**
   * 退款状态名称
   */
  refundStatusCaption?: string;
  /**
   * 退库仓库Id
   */
  refundWarehouseId?: string;
  /**
   * 退库仓库名称
   */
  refundWarehouseName?: string;
  /**
   * 换货补发进度
   */
  reissueProcess?: number;
  /**
   * 换货补发进度名称
   */
  reissueProcessCaption?: string;
  /**
   * 换货补发订单号
   */
  reissueSaleOrderId?: string;
  /**
   * 售后备注
   */
  remark?: string;
  /***
   * 售后附件
   */
  attachment?: string;

  /**
   * 退货物流公司
   */
  returnLogisticsName?: string;
  /**
   * 退货物流单号
   */
  returnLogisticsNo?: string;
  /**
   * 退货状态
   */
  returnStatus?: number;
  /**
   * 退货状态
   */
  returnStatusCaption?: string;
  /**
   * 内部订单号
   */
  saleOrderId?: string;
  /**
   * 店铺Id
   */
  shopId?: number;
  /**
   * 店铺logo url
   */
  shopLogoUrl?: string;
  /**
   * 店铺名称
   */
  shopName?: string;
  /**
   * 售后来源
   */
  srcChannel?: number;
  /**
   * 售后来源名称
   */
  srcChannelCaption?: string;
  /**
   * 提交供应商
   */
  submitSupplier?: number;
  /**
   * 提交供应商名称
   */
  submitSupplierCaption?: string;
  /**
   * 供应商售后状态
   */
  supplierAfterSaleStatus?: SupplierAfterSaleStatusEnum;
  /**
   * 供应商售后状态名称
   */
  supplierAfterSaleStatusCaption?: string;
  /**
   * 供应商商基础资料Id
   */
  supplierId?: number;
  /**
   * 供应商名称
   */
  supplierName?: string;
  /**
   * 供应商应退金额
   */
  supplierRefundAmount?: number;
  /**
   * 供应商实退金额
   */
  supplierRefundRealAmount?: number;
  /**
   * 供应商退款状态
   */
  supplierRefundStatus?: SupplierRefundStatusEnum;
  /**
   * 供应商退款状态名称
   */
  supplierRefundStatusCaption?: string;
  /**
   * 租户Id
   */
  tenantId?: number;
  /**
   * 租户名称
   */
  tenantName?: string;
  /**
   * 镇
   */
  town?: string;

  afterSaleOrderExtVO?: {
    otherIncomeBillNo?: string;
    otherIncomeBillId?: string;
    receiveBillNo?: string;
    receiveBillId?: string;
    payBillNo?: string;
    payBillId?: string;
    expenseBillNo?: string;
    expenseBillId?: string;
    supplierDistributionRemark?: string;
    supplierDistributionAttachment?: string;
    attachmentUpdateTime?: string;
  };
  mallOrderId?: string;
  plainOrderFlag?: number;
  platformContactLogUrl: string;
  extJson?: string;
  qiMenSupplierFlag?: boolean;
  buyerCompensateAmount?: number;
  sellerCompensateAmount?: number;
  buyerCompensateProjectId?: string;
  sellerCompensateProjectId?: string;
  buyerCompensateProjectName?: string;

  sellerCompensateProjectName?: string;
  [property: string]: any;
}

/**
 * cn.yt.slt.oms.provider.controller.sale.response.AfterSaleOrderDetailVO
 *
 * AfterSaleOrderDetailVO
 */
export interface AfterSaleOrderDetailVO {
  /**
   * 售后金额
   */
  amount?: string;
  /**
   * 申请数量
   */
  applyNum?: number;
  /**
   * 组合品标识
   */
  combine?: boolean;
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
  goodsId: string;
  /**
   * 系统商品名称
   */
  goodsName?: string;
  /**
   * 商品图片
   */
  goodsPic?: string;
  /**
   * 内部售后商品订单号
   */
  id?: string;
  /**
   * 单价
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
   * 实收数量
   */
  receiveRealNum?: number;
  /**
   * 应退金额
   */
  refundAmount?: number;
  /**
   * 售后类型
   */
  refundType?: number;
  /**
   * 售后类型
   */
  refundTypeCaption?: string;
  /**
   * 销售单价
   */
  salePrice?: number;
  /**
   * 系统sku编码
   */
  skuCode?: string;
  /**
   * 系统skuId
   */
  skuId?: string;
  /**
   * 系统sku名称
   */
  skuName?: string;
  /**
   * 租户Id
   */
  tenantId?: string;
  /**
   * 租户名称
   */
  tenantName?: string;
  orderMarkList: AfterSalesOrderMarkVO[];
  [property: string]: any;
}

/**
 * cn.yt.slt.oms.provider.controller.sale.response.OrderMarkVO
 *
 * OrderMarkVO
 */
export interface AfterSaleOrderMarkVO {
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
  markName: string;
  /**
   * 标记rgb
   */
  showRGB: string;
}

/**
 * AfterSaleOrderStatisticsVO
 */
export interface AfterSaleOrderStatisticsVO {
  /**
   * 即将超时
   */
  approachingTimeout?: number;
  /**
   * 换货待审核
   */
  exchangeWaitConfirm?: number;
  /**
   * 退款待审核
   */
  refundWaitConfirm?: number;
  /**
   * 补发待审核
   */
  reissueWaitConfirm?: number;
  /**
   * 换货/补发待商家发货
   */
  reissueWaitSellerDelivery?: number;
  /**
   * 退货待审核
   */
  returnWaitConfirm?: number;
  /**
   * 供应商驳回
   */
  supplierReject?: number;
  /**
   * 待退款给分销商
   */
  waitRefund?: number;
  /**
   * 待提交供应商
   */
  waitSubmitSupplier?: number;
  /**
   * 待供应商退款
   */
  waitSupplierRefund?: number;
  [property: string]: any;
}

/**
 * AfterSaleStrategyExecuteRecordQuery
 */
export interface AfterSaleStrategyExecuteRecordQuery {
  /**
   * 线上售后单号
   */
  afterExtOriginalId?: string;
  /**
   * 内部售后单号
   */
  afterSaleOrderId?: string;
  /**
   * 申请时间结束
   */
  applicationTimeEnd?: string;
  /**
   * 申请时间起始
   */
  applicationTimeStart?: string;
  /**
   * 执行结果
   */
  executionResult?: number;
  /**
   * 执行时间结束
   */
  executionTimeEnd?: string;
  /**
   * 执行时间起始
   */
  executionTimeStart?: string;
  /**
   * 线上交易单号
   */
  extOriginalId?: string;
  /**
   * 线上售后类型列表
   */
  mallAfterSaleTypeList?: number[];
  page?: number;
  pageSize?: number;
  /**
   * 内部订单号
   */
  saleOrderId?: string;
  /**
   * 店铺ID
   */
  shopId?: number;
  /**
   * 统计时间结束
   */
  statisticsTimeEnd?: string;
  /**
   * 统计时间起始
   */
  statisticsTimeStart?: string;
  /**
   * 策略ID
   */
  strategyId?: string | number;
  /**
   * 供应商ID
   */
  supplierId?: string;
  /**
   * 租户ID
   */
  tenantId?: string;
  [property: string]: any;
}

/**
 * 自动化策略执行记录
 *
 * AfterSaleStrategyExecuteRecordVO
 */
export interface AfterSaleStrategyExecuteRecordVO {
  /**
   * 线上售后单号
   */
  afterExtOriginalId?: string;
  /**
   * 内部售后订单号
   */
  afterSaleOrderId?: string;
  /**
   * 申请时间
   */
  applicationTime?: string;
  /**
   * 分销商基础资料Id
   */
  distributorId?: number;
  /**
   * 执行结果编码：1-成功、0-失败
   */
  executionResult?: number;
  /**
   * 执行时间
   */
  executionTime?: string;
  /**
   * 线上交易单号
   */
  extOriginalId?: string;
  /**
   * 失败原因，调用平台接口失败时平台返回的失败原因
   */
  failureReason?: string;
  /**
   * 创建时间
   */
  gmtCreate?: string;
  /**
   * 更新时间
   */
  gmtModified?: string;
  /**
   * 主键ID
   */
  id?: number;
  /**
   * 线上售后类型
   */
  mallAfterSaleType?: number;
  /**
   * 线上售后类型名称
   */
  mallAfterSaleTypeName?: string;
  /**
   * 执行操作，当前售后单命中策略后执行的操作
   */
  operationExecuted?: string;
  /**
   * 退款金额
   */
  refundAmount?: number;
  /**
   * 内部订单号
   */
  saleOrderId?: string;
  /**
   * 店铺Id
   */
  shopId?: number;
  /**
   * 店铺名称
   */
  shopName?: string;
  /**
   * 策略名称，自动化策略的策略名称
   */
  strategyId?: number;
  /**
   * 策略名称，自动化策略的策略名称
   */
  strategyName?: string;
  /**
   * 供应商商基础资料Id
   */
  supplierId?: number;
  /**
   * 供应商商基础资料名称
   */
  supplierName?: string;
  /**
   * 租户ID
   */
  tenantId?: number;
  traceId?: string;
  [property: string]: any;
}

/**
 * AfterSaleStrategyExecuteRecordStatisticsVO
 */
export interface AfterSaleStrategyExecuteRecordStatisticsVO {
  /**
   * 总金额
   */
  allAmount?: number;
  /**
   * 总数量
   */
  allCount?: number;
  /**
   * 已覆盖金额
   */
  coveredAmount?: number;
  /**
   * 已覆盖数量
   */
  coveredCount?: number;
  /**
   * 已覆盖百分比
   */
  coveredPercent?: number;
  /**
   * 未覆盖金额
   */
  notCoveredAmount?: number;
  /**
   * 未覆盖数量
   */
  notCoveredCount?: number;
  /**
   * 未覆盖百分比
   */
  notCoveredPercent?: number;
  [property: string]: any;
}

export type OmsAfterSalesStatisticsParams = {
  afterSaleOrderPageQuery?: CommonRecord;
};

/**
 * SimpleTenantStrategyVO
 */
export interface AfterSaleTenantStrategyVO {
  /**
   * 执行动作
   */
  action?: string;
  /**
   * 有效时间结束
   */
  activeTimeEnd?: string;
  /**
   * 有效时间开始
   */
  activeTimeStart?: string;
  /**
   * 有效类型 1 长期有效 2 限定时间
   */
  activeType?: number;
  /**
   * 业务二级分类
   */
  bizSubType?: number;
  /**
   * 业务二级分类
   */
  bizSubTypeName?: string;
  /**
   * 业务类型
   */
  bizType?: number;
  /**
   * 业务类型名称
   */
  bizTypeCaption?: string;
  /**
   * 策略条件列表
   */
  conditionVOList?: AfterSaleSellerStrategyConditionVO[];
  /**
   * 创建人名称
   */
  createUserName?: string;
  /**
   * 有效期名称
   */
  effectiveStatusCaption?: string;
  /**
   * 创建时间
   */
  gmtCreate?: string;
  /**
   * 修改时间
   */
  gmtModified?: string;
  id?: number;
  /**
   * 修改人名称
   */
  modifiedUserName?: string;
  /**
   * 关联店铺个数
   */
  relatedShopCount?: number;
  /**
   * 关联供应商个数
   */
  relatedSupplierCount?: number;
  /**
   * 状态
   */
  status?: boolean;
  /**
   * 策略名名称
   */
  strategyName?: string;
  /**
   * 租户d
   */
  tenantId?: number;
  /**
   * 租户名称
   */
  tenantName?: string;
  /**
   * 业务类型
   */
  type?: number;
  [property: string]: any;
}

/**
 *
 * AfterSaleSellerStrategyConditionVO
 */
export interface AfterSaleSellerStrategyConditionVO {
  /**
   * 条件code
   */
  conditionCode?: StrategyConditionTypeEnum;
  /**
   * 条件值
   */
  conditionValue?: string[];
  id?: number;
  matchType?: number;
  /**
   * 策略id
   */
  strategyId?: number;
  /**
   * 租户d
   */
  tenantId?: number;
  [property: string]: any;
}
export interface AfterSaleSellerStrategyListVO {
  /**
   * 执行动作
   */
  action?: string;
  /**
   * 有效时间结束
   */
  activeTimeEnd?: string;
  /**
   * 有效时间开始
   */
  activeTimeStart?: string;
  /**
   * 有效类型 1 长期有效 2 限定时间
   */
  activeType?: number;
  /**
   * 业务二级分类
   */
  bizSubType?: number;
  /**
   * 业务二级分类
   */
  bizSubTypeName?: string;
  /**
   * 业务类型
   */
  bizType?: number;
  /**
   * 业务类型名称
   */
  bizTypeCaption?: string;
  /**
   * 策略条件列表
   */
  conditionVOList?: AfterSaleSellerStrategyConditionVO[];
  /**
   * 创建人名称
   */
  createUserName?: string;
  /**
   * 有效期名称
   */
  effectiveStatusCaption?: string;
  /**
   * 创建时间
   */
  gmtCreate?: string;
  /**
   * 修改时间
   */
  gmtModified?: string;
  id?: string;
  /**
   * 修改人名称
   */
  modifiedUserName?: string;
  /**
   * 关联店铺个数
   */
  relatedShopCount?: number;
  /**
   * 关联供应商个数
   */
  relatedSupplierCount?: number;
  /**
   * 状态
   */
  status?: boolean;
  /**
   * 策略名名称
   */
  strategyName?: string;
  /**
   * 租户d
   */
  tenantId?: number;
  /**
   * 租户名称
   */
  tenantName?: string;
  /**
   * 业务类型
   */
  type?: number;
  [property: string]: any;
}

/***列表查询 */
export interface AfterSalesListQuery {
  /**
   * 执行动作
   */
  action?: string;
  /**
   * 有效时间结束
   */
  activeTimeEnd?: string;
  /**
   * 有效时间开始
   */
  activeTimeStart?: string;
  /**
   * 有效类型 1 长期有效 2 限定时间
   */
  activeType?: number;
  /**
   * 业务二级分类
   */
  bizSubType?: number;
  /**
   * 业务二级分类
   */
  bizSubTypeName?: string;
  /**
   * 业务类型
   */
  bizType?: number;
  /**
   * 业务类型名称
   */
  bizTypeCaption?: string;
  /**
   * 策略条件列表
   */
  conditionVOList?: AfterSaleSellerStrategyConditionVO[];
  /**
   * 创建人名称
   */
  createUserName?: string;
  /**
   * 有效期名称
   */
  effectiveStatusCaption?: string;
  /**
   * 创建时间
   */
  gmtCreate?: string;
  /**
   * 修改时间
   */
  gmtModified?: string;
  id?: number;
  /**
   * 修改人名称
   */
  modifiedUserName?: string;
  /**
   * 关联店铺个数
   */
  relatedShopCount?: number;
  /**
   * 关联供应商个数
   */
  relatedSupplierCount?: number;
  /**
   * 状态
   */
  status?: boolean;
  /**
   * 策略名名称
   */
  strategyName?: string;
  /**
   * 租户d
   */
  tenantId?: number;
  /**
   * 租户名称
   */
  tenantName?: string;
  /**
   * 业务类型
   */
  type?: number;
  [property: string]: any;
}

/***统计查询 */
/*** 策略新增 */
/**
 * SimpleTenantStrategyRequest
 */
export interface Request {
  /**
   * 有效时间结束
   */
  activeTimeEnd?: string;
  /**
   * 有效时间开始
   */
  activeTimeStart?: string;
  /**
   * 有效类型 1 长期有效 2 限定时间
   */
  activeType?: number;
  /**
   * 业务二级分类
   */
  bizSubType?: number;
  /**
   * 业务类型
   */
  bizType?: number;
  conditionRequestList?: AfterSaleSellerStrategyConditionVO[];
  /**
   * 当前用户Id
   */
  currentUserId?: number;
  /**
   * 当前用户名称
   */
  currentUserName?: string;
  /**
   * 主键Id
   */
  id?: number;
  /**
   * 当前ip
   */
  ip?: string;
  /**
   * 状态
   */
  status?: boolean;
  /**
   * 策略名称
   */
  strategyName?: string;
  /**
   * 租户Id
   */
  tenantId?: number;
  /**
   * 租户名称
   */
  tenantName?: string;
  /**
   * 业务三级分类
   */
  type?: number;
  [property: string]: any;
}

/**
 * cn.yt.slt.oms.provider.controller.sale.request.SimpleTenantStrategyConditionRequest
 *
 * SimpleTenantStrategyRequest
 */
export interface AfterSalesStrategyAddRequest {
  /**
   * 条件code
   */
  conditionCode: string;
  /**
   * 条件值
   */
  conditionValue: string[];
  /**
   * 当前用户Id
   */
  currentUserId?: number;
  /**
   * 当前用户名称
   */
  currentUserName?: string;
  /**
   * 当前ip
   */
  ip?: string;
  /**
   * 匹配类型
   */
  matchType: number;
  /**
   * 租户Id
   */
  tenantId?: number;
  /**
   * 租户名称
   */
  tenantName?: string;

  bizSubType?: string;
  [property: string]: any;
}
export interface AfterSaleStrategyAutoDetail {
  /**
   * 执行动作
   */
  action?: string;
  /**
   * 有效时间结束
   */
  activeTimeEnd?: string;
  /**
   * 有效时间开始
   */
  activeTimeStart?: string;
  /**
   * 有效类型 1 长期有效 2 限定时间
   */
  activeType?: number;
  /**
   * 业务二级分类
   */
  bizSubType?: number;
  /**
   * 业务二级分类
   */
  bizSubTypeName?: string;
  /**
   * 业务类型
   */
  bizType?: number;
  /**
   * 业务类型名称
   */
  bizTypeCaption?: string;
  /**
   * 策略条件列表
   */
  conditionVOList?: AfterSaleSellerStrategyConditionVO[];
  /**
   * 创建人名称
   */
  createUserName?: string;
  /**
   * 有效期名称
   */
  effectiveStatusCaption?: string;
  /**
   * 创建时间
   */
  gmtCreate?: string;
  /**
   * 修改时间
   */
  gmtModified?: string;
  id?: number;
  /**
   * 修改人名称
   */
  modifiedUserName?: string;
  /**
   * 关联店铺个数
   */
  relatedShopCount?: number;
  /**
   * 关联供应商个数
   */
  relatedSupplierCount?: number;
  /**
   * 状态
   */
  status?: boolean;
  /**
   * 策略名名称
   */
  strategyName?: string;
  /**
   * 租户d
   */
  tenantId?: number;
  /**
   * 租户名称
   */
  tenantName?: string;
  /**
   * 业务类型
   */
  type?: number;
  [property: string]: any;
}

export interface AfterSaleBillListQuery {
  afterExtOriginalIdList?: string[];
  afterSaleOrderIdList?: string[];
  afterSaleStatusList?: string[];
  afterSaleTypeList?: string[];
  businessTypeList?: string[];
  buyerNickList?: string[];
  confirmReceiptTimeEnd?: Date;
  confirmReceiptTimeStart?: Date;
  confirmReceiptUserId?: string[];
  confirmTimeEnd?: Date;
  confirmTimeStart?: Date;
  createTimeEnd?: Date;
  createTimeStart?: Date;
  createUserIdList?: string[];
  deliveryLogisticsNoList?: string[];
  distributorIdList?: string[];
  extOriginalIdList?: string[];
  fields?: string;
  genBillStatusList?: string[];
  leftProcessQueryType?: number;
  mallAfterSaleStatusList?: string[];
  mallAfterSaleTypeList?: string[];
  offset?: number;
  originalWarehouseIdList?: string[];
  page?: number;
  pageSize?: number;
  payTimeEnd?: Date;
  payTimeStart?: Date;
  pushErpStatusList?: string[];
  queryTypeFlag?: number;
  receiverMobileList?: string[];
  receiverName?: string;
  refundExceptionIdList?: string[];
  refundStatusList?: string[];
  refundWarehouseIdList?: string[];
  returnLogisticsNoList?: string[];
  returnStatusList?: string[];
  saleOrderIdList?: string[];
  shopIdList?: string[];
  skuCodeList?: string[];
  srcChannelList?: string[];
  submitSupplier?: number;
  supplierIdList?: string[];
  supplierRefundStatusList?: string[];
  tenantId?: number;
  [property: string]: any;
}

/**
 * AfterSaleAttachmentDetailGroupVO
 */
export interface AfterSaleAttachmentDetailGroupVO {
  /**
   * 我的附件/备注
   */
  afterSaleAttachment?: AfterSaleAttachmentDetailVO;
  /**
   * 供分附件/备注
   */
  supplierDistributionAttachment?: AfterSaleAttachmentDetailVO[];
  [property: string]: any;
}

/**
 * 我的附件/备注
 *
 * AfterSaleAttachmentDetailVO
 */
export interface AfterSaleAttachmentDetailVO {
  /**
   * 修改时间
   */
  attachmentUpdateTime?: string;
  /**
   * 附件
   */
  attachmentUrlList?: string[];
  /**
   * 备注
   */
  remark?: string;
  /**
   * 租户id
   */
  tenantId?: string;
  /**
   * 租户名称
   */
  tenantName?: string;
  [property: string]: any;
}

export interface UpdateAfterSaleRemarkAndAttachmentParam {
  /***
   * 供分附件列表
   */
  supplierDistributionAttachmentList?: string[];
  /**
   * 供分备注
   */
  supplierDistributionRemark?: string;
  /**
   * 我的附件
   */
  attachmentList?: string[];
  /***
   * 我的备注
   */
  remark?: string;
  /***
   * ids
   */
  afterSaleOrderIdList?: string[];
  [property: string]: any;
}

export interface AfterSaleCombineDetailOneDTO {
  combineDetailOne: boolean;
  hasApplyNum: number;
  canApplyNum: number;
  combinationDetail: AfterSaleCombinationDetail;
}

export interface AfterSaleCombinationDetail {
  sourceSkuId: string;
  sourceSpuId: string;
  goodsNum: string;
  unitPrice: string;
  amount: string;
  apportionmentRatio: number;
}
