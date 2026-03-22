import type { BooleanNumber } from '@slt/utils';
import type { CommonDateType } from '../../common.types';
import type { ReturnBillNoDTO, UserTagType } from '../../stock/statement.type';
import type { StrOption } from '@slt/base-ui';

/** 应收账款汇总页面，请求参数data */
export type RequestBasicSummaryQueryData = {
  /** 客户 */
  customerIds?: string[];
  /** 状态过滤 */
  status?: 0 | 1;
  /** 应收过滤 */
  amountIsZero?: 1 | 2;
};
/** 应收/预收明细页面，请求参数data */
export type RequestCollectionDetailQueryData = {
  /** 客户(前端使用) */
  customer?: StrOption | StrOption[];
  /** 客户名称 */
  customerIds: string[];
  /** 业务对象 */
  bizUserIds?: string[];
  /** 单据开始时间 */
  startTime?: Date;
  /** 单据结束时间 */
  endTime?: Date;
  /** 1表示应收明细 */
  receivableDetail?: 1 | 0;
  page: number;
  pageSize: number;
};
/** 客户对账页面，请求参数data */
export type RequestBasicReconciliationQueryData = {
  /** 是否生成对账单，0：否，1：是 */
  statementStatus?: number;
  /** 对账状态，0：未完成，1：已完成 */
  settlementStatus?: number;
  /** 客户名称 */
  customerIds?: string[];
  /** 业务对象 */
  bizUserIds?: string[];
  /** 单据开始时间 */
  startTime?: string;
  /** 单据结束时间 */
  endTime?: string;
  /** 单据类型 */
  billTypes?: string[];
  /** 单据来源 */
  sourceTypes?: string[];
  /** 业务类型 */
  businessTypes?: string[];
  /** 是否包含期初 */
  containOpening?: BooleanNumber;
  page: number;
  pageSize: number;
};
/** 获取分享账单链接，请求参数data */
export type RequestBasicShareBillQueryData = {
  /** 客户名称 */
  customerIds?: string[];
  /** (对账时间 )单据开始时间 */
  startTime?: CommonDateType;
  /** (对账时间 )单据结束时间 */
  endTime?: CommonDateType;
  /** 单据类型 */
  billTypes?: string[];
  /** 业务类型 */
  businessTypes?: string[];
  /** 对账列表页面地址 */
  httpPath: string;
  /** 金额类型 1 应收 2 应付 */
  amountType: 1 | 2;
};
/** 更新是否对账请求参数 */
export type RequestUpdateHasReconciliationData = {
  ids?: string[];
  status: number;
};

/** 应收账款汇总页面，table数据字段 */
export type ResponseSummaryData = {
  id: string;
  /** 客户名称 */
  customerName: string;
  /** 客户编码 */
  customerCode: string;
  /** 客户id */
  customerId: string;
  /** 客户标签 */
  customerTag: string[];
  /** 业务用途 */
  business: string[];
  /** 状态 */
  status: string;
  /** 预收余额 */
  advanceAmount: string;
  /** 预收总额 */
  // prepaidTotal: string;
  /** 通用余额 */
  // universalBalance: string;
  /** 专项余额 */
  // specialBalance: string;
  /** 应收余额 */
  arrearsAmount: string;
  /** 是否是物流供应商 */
  logisticsProvider: boolean;
  /** 物流供应商id */
  userLogisticsId: string;
};

/** 应收/付账款汇总，表尾合计字段 */
export type ResponseSummaryTotalData = {
  /** 预收/付余额合计 */
  totalAdvanceAmount: number;
  /** 应收/付余额合计 */
  totalArrearsAmount: number;
};

/** 应收/预收明细页面，table数据字段 */
export type ResponseDetailData = {
  id: string;
  /** 是否对账 */
  settlementStatus?: number;
  /** 客户id */
  customerId: string;
  /** 客户名称 */
  customerName: string;
  /** 客户编码 */
  customerCode: string;
  /** 客户标签 */
  customerTag: string;
  /** 单据日期 */
  billDateTime: string;
  /** 单据id */
  billId: string;
  /** 单据编号 */
  billNo: string;
  /** 单据类型（编号） */
  billType: string;
  /** 单据类型（名称） */
  billTypeName: string;
  /** 业务类型(编号) */
  businessType?: string;
  /** 业务类型(业务名称) */
  businessName: string;
  /** 业务员 */
  salesManName: string;
  /** 部门 */
  departmentName: string;
  /** 单据备注 */
  remark: string;
  /** 预收发生额 */
  advanceAmount: string;
  /** 应收 */
  receivableAmount: string;
  /** 已收 */
  receivedAmount: string;
  /** 待收 */
  arrearsAmount: string;
  /** 应收余额（需要自己算） */
  balanceReceivable?: string;
  /** 预收余额（需要自己算） */
  balanceAdvance?: string;
  /** 应收明细里应收发生额字段，客户对账页面的待收字段 */
  occurAmount?: string;
  /** 待结算金额 */
  waitSettlementAmount?: string;
  /** 单据来源 */
  sourceType?: number;
  /** 关联售后订单号 */
  relatedAfterOrderNo?: string;
  /** 关联售后退货单号 */
  relatedAfterSaleNo?: string;
  /** 关联售后退货单id */
  relatedAfterSaleId?: string;
  /** 是否生成对账单 */
  statementStatus?: number;
  /** 对账单号 */
  statementNo?: string;
  /** 对账单id */
  statementId?: string;
  /** 收付款单号 */
  receiveBillNo?: string;
  /** 客户类型 */
  customerSourceType: UserTagType;
  /** 关联销售退货单号信息 */
  returnBillNoDTOS?: ReturnBillNoDTO[];
};

/** 客户/供应商对账的表尾合计数据 */
export type ResponseReconciliationTotalData = {
  billCount: string;
  totalQuantity: string;
  goodsTotalAmount: string;
  totalFreightAmount: string;
  receivableAmount: string;
  receivedAmount: string;
  arrearsAmount: string;
  beforeArrearsAmount: string;
  beforeAdvanceAmount: string;
  beforePagesArrearsAmount: string;
};

/** 应收/应付明细，合计字段 */
export type ResponseDetailTotalData = {
  // 应收发生额合计
  arrearsAmount: string;
  // 预收发生额合计
  advanceAmount: string;
  // 此前待收
  beforeAdvanceAmount: string;
  // 此前应收
  beforeArrearsAmount: string;
  // 前一页应收余额
  beforePagesArrearsAmount: string;
  // 前一页预收余额
  beforePagesAdvanceAmount: string;
};

/** 应收明细页面，包含应收余额 */
export type ResponseReceivableDetailData = ResponseDetailData;
/** 预收明细页面，包含预收余额 */
export type ResponsePrepaidDetailData = ResponseDetailData;
/** 客户对账页面，table数据字段 */
export type ResponseReconciliationData = ResponseDetailData;
/** 分享账单页面，table数据字段 */
export type ResponseShareBillData = ResponseDetailData;
/** 收付款单 */
export type ResponsePayReceiveBillData = ResponseDetailData;

/** 表头统计数据返回数据 */
export type ResponseHeaderStatisticsData = {
  /** 单据数 */
  billCount: string;
  /** 应收 */
  receivableAmount?: string;
  /** 已收 */
  receivedAmount?: string;
  /** 待收 */
  arrearsAmount?: string;
  /** 历史欠款 */
  beforeArrearsAmount?: string;
  /** 此前预收 */
  beforeAdvanceAmount?: string;
  /** 前一页应收总金额（对账和应收明细） */
  beforePagesArrearsAmount?: string;
  /** 前一页预收总金额（预收明细） */
  beforePagesAdvanceAmount?: string;
  /** 单据开始时间 */
  startTime?: string;
  /** 单据结束时间 */
  endTime?: string;
  /** 分销商名称 */
  tenantName?: string;
};

export type ContrastQuery = {
  querySourceType?: number;
  /** 传1排除期初单 */
  excludeOpening?: number;
  advanceNotZero?: number;
  /**
   * 售后单号
   */
  afterSaleOrderNoList?: string[];
  amountType?: number;
  billId?: string;
  billIdList?: number[];
  billNo?: string;
  /**
   * 单据编号
   */
  billNoList?: string[];
  /**
   * 单据编号匹配类型
   */
  billNoMatchType?: number;
  billTypes?: string[];
  /**
   * 业务对象id
   */
  bizUserIds?: number[];
  businessTypes?: number[];
  /**
   * 是否包含期初，0:否，1:是
   */
  containOpening?: number;
  contractBillType?: string[];
  /**
   * 客户
   */
  customerIdList?: number[];
  customerIds: string[];
  /**
   * 数据权限-客户id为null
   */
  distributorIdIsNull?: boolean;
  endTime?: string;
  /**
   * 排除单据类型范围筛选单据类型
   */
  excludeFilterBillTypes?: string[];
  /**
   * 排除业务类型范围筛选业务类型
   */
  excludeFilterBusinessTypes?: number[];
  excludeIds?: number[];
  httpPath?: string;
  ids?: string[];
  offset?: number;
  order?: Order;
  page?: number;
  pageSize?: number;
  /**
   * 查询类型：1-收款单 2-付款单
   */
  queryType?: number;
  receivableDetail?: number;
  /**
   * 收款状态，1:未收款，2:部分收款，3：已收款
   */
  receiveStatus?: number;
  receiveStatusList?: number[];
  /**
   * 内部单号
   */
  resourceBillNoList?: string[];
  /**
   * 线上交易单号
   */
  resourceOnlineBillNoList?: string[];
  /**
   * 原始单号
   */
  resourcePlatformBillNoList?: string[];
  /**
   * 销售退货单号
   */
  saleReturnOrderNoList?: string[];
  salesManIds?: number[];
  /**
   * 待结算金额不为0
   */
  settlementAmountNonZero?: boolean;
  /**
   * 结算状态，0:未结算，1:已结算
   */
  settlementStatus?: number;
  /**
   * 数据权限-店铺id为null
   */
  shopIdIsNull?: boolean;
  /**
   * =========带权限=============
   */
  shopIdList?: number[];
  /**
   * 店铺id
   */
  shopIds?: number[];
  /**
   * 展示关联费用单，0:否，1:是
   */
  showCostBill?: number;
  /**
   * 展示关联退货单，0:否，1:是
   */
  showSaleReturnBill?: number;
  /**
   * 单据来源
   */
  sourceTypes?: number[];
  startTime?: string;
  /**
   * 对账单单号
   */
  statementNoList?: string[];
  /**
   * 是否生成对账单，0:否，1:是
   */
  statementStatus?: number;
  /**
   * 数据权限-供应商id为null
   */
  supplierIdIsNull?: boolean;
  tenantId?: number;
  tenantType?: number;
  timeRangeExcludeBillTypes?: string[];
  totalBeforePageSize?: number;
  /**
   * 数据权限-仓库id为null
   */
  warehouseIdIsNull?: boolean;
};
export interface Order {
  fieldName?: string;
  orderBy?: number;
}
export interface ContrastRecordRespVO {
  /**
   * 预充值金额
   */
  advanceAmount?: number;
  amountType?: number;
  receiveAmount?: number;
  /**
   * 欠款
   */
  arrearsAmount?: number;
  billDateTime?: string;
  billId?: string;
  billNo?: string;
  billType?: string;
  billTypeName?: string;
  /**
   * 业务对象id
   */
  bizUserId?: number;
  /**
   * 业务对象名称
   */
  bizUserName?: string;
  businessId?: number;
  businessName?: string;
  businessType?: number;
  customerCode?: string;
  customerId?: number;
  customerName?: string;
  customerTag?: string[];
  departmentId?: number;
  departmentName?: string;
  /**
   * 运费
   */
  freightAmount?: number;
  /**
   * 商品总价
   */
  goodsTotalAmount?: number;
  id?: string;
  /**
   * 发生额
   */
  occurAmount?: number;
  /**
   * 应收
   */
  receivableAmount?: number | string;
  /**
   * 收款单号
   */
  receiveBillNo?: string;
  /**
   * 已收
   */
  receivedAmount?: number;
  /**
   * 收款状态
   */
  receiveStatus?: number;
  receiveStatusDesc?: string;
  /**
   * 关联售后订单号
   */
  relatedAfterOrderNo?: string;
  /**
   * 关联退货单id
   */
  relatedAfterSaleId?: string;
  /**
   * 关联退货单号
   */
  relatedAfterSaleNo?: string;
  remark?: string;
  /**
   * 内部单号
   */
  resourceBillNo?: string;
  /**
   * 线上交易单号
   */
  resourceOnlineBillNo?: string;
  /**
   * 原始单号
   */
  resourcePlatformBillNo?: string;
  salesManId?: number;
  salesManName?: string;
  /** 对账状态，1：已完成，0：未完成 */
  settlementStatus?: number;
  /**
   * 店铺id
   */
  shopId?: number;
  /**
   * 店铺名称
   */
  shopName?: string;
  /**
   * 单据来源
   */
  sourceType?: number;
  /**
   * 单据来源描述
   */
  sourceTypeDesc?: string;
  /**
   * 订单来源
   */
  srcChannel?: number;
  srcChannelDesc?: string;
  /**
   * 对账单id
   */
  statementId?: number;
  /**
   * 对账单号
   */
  statementNo?: number;
  /**
   * 对账单生成状态，0:未生成，1:已生成
   */
  statementStatus?: number;
  /**
   * 商品数量
   */
  totalQuantity?: number;
  /** 分摊金额 */
  apportionAmount?: string | number;
  /** 已有的费用明细对应的 */
  categoryShareAmountList?: {
    categoryId: string;
    shareAmount?: string | number;
  }[];
}
