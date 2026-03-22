import type { IOption } from '@slt/base-ui';

export type OmsCommissionDrawListPageParams = {
  /** 查询结束时间 */
  createTimeEnd?: string;
  /** 查询开始时间 */
  createTimeStart?: string;
  /** 账号名称 */
  loginName?: string;
  /** 注册手机号 */
  registerMobile?: string;
  /** 客户名称(接口传参) */
  tenantName?: string;
  /** 客户标签(接口传参) */
  tenantTagList?: string[];
  /** 客户标签(表单值) */
  tenantTags?: IOption[];
  /** 商务经理(接口传参) */
  businessManagerUserList?: string[];
  /** 商务经理(表单值) */
  businessManagers?: IOption[];
  /** 商务专员(接口传参) */
  businessSpecialistUserList?: string[];
  /** 商务专员(表单值) */
  businessSpecialists?: IOption[];
};

export type OmsCommissionDrawListPageDTO = {
  id: string;
  /** 商务经理 */
  businessManagerUser?: string;
  /** 商务专员 */
  businessSpecialistUser?: string;
  /** 抽佣总金额 */
  commissionDrawAmount?: number;
  /** 联系人 */
  contactUser?: string;
  /** 创建时间 */
  gmtCreate?: string;
  /** 更新时间 */
  gmtModified?: string;
  /** 登录名称 */
  loginName?: string;
  /** 注册手机号 */
  registerMobile?: string;
  /** 身份 */
  role?: string;
  /** 内部订单号 */
  saleOrderId?: number;
  /** 租户Id */
  tenantId?: string;
  /** 租户名称 */
  tenantName?: string;
  /** 客户标签 */
  tenantTag?: string;
};

export type OmsCommissionDrawSummaryDTO = {
  commissionDrawAmountSummary?: string;
};

export type OmsCommissionDrawDetailListPageParams = {
  /** 客户id */
  customerId?: string;
  /** 登录名称 */
  loginName?: string;
  /** 业务类型 多选 */
  businessTypeList?: string[];
  /** 发货时间 开始 */
  deliveryTimeStart?: string;
  /** 发货时间 结束 */
  deliveryTimeEnd?: string;
  /** 创建开始时间 */
  createTimeStart?: string;
  /** 创建结束时间 */
  createTimeEnd?: string;
  /** 下单时间 开始 */
  orderCreateTimeStart?: string;
  /** 下单时间 开始 */
  orderCreateTimeEnd?: string;
  /** 支付时间 开始 */
  payTimeStart?: string;
  /** 支付时间 结束 */
  payTimeEnd?: string;
  /** 原始单号 多选 */
  sourceExtOriginalIdList?: string[];
  /** 内部订单号 多选 */
  saleOrderIdList?: string[];
  /** 线上交易单号 多选 */
  extOriginalIdList?: string[];
  /** 订单状态 多选 */
  orderStatusList?: string[];
  /** 租户Id */
  tenantId?: string;
  /** 店铺名称 多选 */
  shopIdList?: string[];
};

export type OmsCommissionDrawDetailListPageDTO = {
  id: string;
  /** 订单类型 */
  businessType?: string;
  /** 抽佣规则 */
  commissionDrawBizType?: string;
  /** 合计抽佣金额 */
  commissionDrawAmount?: string;

  /** 分销抽佣金额 */
  displayCommissionDrawDisAmount?: string;
  /** 分销业务抽佣扣点 */
  displayCommissionDrawDisPoints?: string;

  /** 自营抽佣金额 */
  displayCommissionDrawSelfAmount?: string;
  /** 自营业务抽佣扣点 */
  displayCommissionDrawSelfPoints?: string;

  /** 供销抽佣金额 */
  displayCommissionDrawSupplierAmount?: string;
  /** 供销业务抽佣扣点 */
  displayCommissionDrawSupplierPoints?: string;

  /** 供销结算金额 */
  displayDisAmount?: string;
  /** 分销采购金额 */
  displayPurchaseAmount?: string;
  /** 自营销售金额 */
  displaySaleAmount?: string;

  /** 创建时间 */
  gmtCreate?: string;
  /** 登录名称 */
  loginName?: string;
  /** 店铺logo */
  shopLogoUrl?: string;
  /** 店铺名称 */
  shopName?: string;
  /** 租户Id */
  tenantId?: string;
  /** 租户名称 */
  tenantName?: string;
  /** 订单状态 */
  orderStatus?: string;
  /** 付款时间 */
  payTime?: string;
  /** 下单时间 */
  orderCreateTime?: string;
  /** 原始订单号 */
  sourceExtOriginalId?: string;
  /** 内部订单号 */
  saleOrderId?: string;
  /** 线上交易单号 */
  extOriginalId?: string;
};

export type OmsCommissionDrawDetailSummaryDTO = {
  /** 抽佣金额合计 */
  commissionDrawAmountSummary?: string;
  /** 分销抽佣金额合计 */
  commissionDrawDisAmountSummary?: string;
  /** 自营抽佣金额合计 */
  commissionDrawSelfAmountSummary?: string;
  /** 供销抽佣金额合计 */
  commissionDrawSupplierAmountSummary?: string;
  /** 供销结算金额合计 */
  disAmountSummary?: string;
  /** 分销采购金额合计 */
  purchaseAmountSummary?: string;
  /** 自营销售金额合计 */
  saleAmountSummary?: string;
};
