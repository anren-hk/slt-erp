import type { CommonRecord } from 'packages/base-utils/src';

type CommonSearchParams = {
  /**
   * 店铺id
   */
  shopIdList?: number;
  /**
   * 记录编号列表
   */
  recordNoList?: string[];
  /**
   * 记录编号列表精确/模糊查询类型
   */
  recordNoListVagueType?: number;
  /**
   * 自定义备注
   */
  customRemark?: string;
  /** 收支方向 1:支出2:收入 */
  direction: number;
  /**
   * 利润表项目模糊查询
   */
  categoryNos?: string[];
  /**
   * 费用单号列表
   */
  expenseBillNoList?: string[];
  /**
   * 收款单号列表
   */
  receiveBillNoList?: string[];
  /**
   * 账单筛选 0无差异，1有差异，不传查全部
   */
  billDifferenceStatus?: number;
  page: number;
  pageSize: number;
};

export type CommonPlatformOriginalBillSearchDTO = {
  /**
   * 书链通记录编号
   */
  recordNo: string;
  /**
   * 平台账单类型
   */
  type: number;
  /**
   * 平台账单子类型
   */
  subType: number;

  /**
   * 店铺id
   */
  shopId: number;

  /**
   * 店铺名称
   */
  shopName: string;

  /**
   * 店铺平台类型
   */
  platformType: number;
  /**
   * 平台类型描述
   */
  platformTypeText: string;

  /**
   * 自定义备注
   */
  customRemark: string;

  /**
   * 账单项目
   */
  categoryName: string;

  /**
   * 账期 yyyy-MM-dd
   */
  billData: string;

  /**
   * 租户id
   */
  tenantId: number;

  /**
   * 创建人id
   */
  createUserId: number;

  /**
   * 创建人名称
   */
  createUserName: string;

  /**
   * 最后修改人id
   */
  modifiedUserId: number;

  /**
   * 最后修改人名称
   */
  modifiedUserName: string;

  /**
   * 是否删除
   */
  delete: boolean;

  /**
   * 创建时间
   */
  gmtCreate: string;

  /**
   * 修改时间
   */
  gmtModified: string;

  /**
   * 收支方向
   */
  direction: number;

  /**
   * 收支方向
   */
  directionDesc: string;
  /**
   * 费用单id
   */
  expenseBillId?: number;
  /**
   * 费用单号
   */
  expenseBillNo?: string;
  /**
   * 费用单差异状态
   */
  expenseBillDifferenceStatus?: number;
  /**
   * 收款单id
   */
  receiveBillId?: number;
  /**
   * 收款单号
   */
  receiveBillNo?: string;
  /**
   * 收款单差异状态
   */
  receiveBillDifferenceStatus?: number;
  /**
   * 利润表项目
   */
  financeCategoryName?: string;
};

export type StockPlatformBillTxAlipaySearchParams = CommonSearchParams & {
  /**
   * 发生时间开始
   */
  occurrenceTimeStart?: string;
  /**
   * 发生时间结束
   */
  occurrenceTimeEnd?: string;
  /**
   * 线上单号列表
   */
  onlineNoList?: string[];
  /**
   * 线上单号查询类型，是否精确匹配（0：精确，1：模糊）
   */
  onlineNoListVagueType?: number;
  /**
   * 商户订单号列表
   */
  merchantOrderNoList?: string[];
  /**
   * 商户订单号查询类型，是否精确匹配（0：精确，1：模糊）
   */
  merchantOrderNoListVagueType?: number;
  /**
   * 业务流水号列表
   */
  bizSerialNoList?: string[];
  /**
   * 业务流水号查询类型，是否精确匹配（0：精确，1：模糊）
   */
  bizSerialNoListVagueType?: number;
  /**
   * 财务订单号列表
   */
  extOrderNoOneList?: string[];
  /**
   * 财务订单号查询类型，是否精确匹配（0：精确，1：模糊）
   */
  extOrderNoOneListVagueType?: number;
  /**
   * 备注（模糊）
   */
  remark?: string;
  /**
   * 对方账户（模糊）
   */
  account?: string;
};

export type StockPlatformBillTxAlipaySearchDTO =
  CommonPlatformOriginalBillSearchDTO & {
    /**
     * 账务订单号
     */
    extOrderNoOne?: string;

    /**
     * 业务流水号
     */
    bizSerialNo?: string;

    /**
     * 商户订单号
     */
    merchantOrderNo?: string;

    /**
     * 业务基础订单号
     */
    extOrderNoTwo?: string;

    /**
     * 商品名称
     */
    platformGoodsName?: string;

    /**
     * 对方账号
     */
    account?: string;

    /**
     * 发生时间
     */
    occurrenceTime?: string;

    /**
     * 收入金额
     */
    incomeAmount?: string;

    /**
     * 支出金额
     */
    spendAmount?: string;

    /**
     * 业务类型
     */
    bizType?: string;

    /**
     * 备注
     */
    remark?: string;

    /**
     * 线上单号
     */
    onlineNo?: string;

    /**
     * 线上单号对应实际店铺
     */
    extFieldOne?: string;

    /**
     * 业务描述
     */
    bizDesc?: string;

    /**
     * 业务账单来源
     */
    extBizFieldOne?: string;

    /**
     * 业务订单号
     */
    extBizFieldTwo?: string;
  };

export type StockPlatformBillTxWechatSearchParams = CommonSearchParams & {
  /**
   * 入账时间开始
   */
  occurrenceTimeStart?: string;
  /**
   * 入账时间结束
   */
  occurrenceTimeEnd?: string;
  /**
   * 线上单号列表
   */
  onlineNoList?: string[];
  /**
   * 线上单号查询类型，是否精确匹配（0：精确，1：模糊）
   */
  onlineNoListVagueType?: number;
  /**
   * 淘宝订单编号列表
   */
  platformOrderNoList?: string[];
  /**
   * 淘宝订单编号查询类型，是否精确匹配（0：精确，1：模糊）
   */
  platformOrderNoListVagueType?: number;
  /**
   * 支付流水号列表
   */
  bizSerialNoList?: string[];
  /**
   * 支付流水号查询类型，是否精确匹配（0：精确，1：模糊）
   */
  bizSerialNoListVagueType?: number;
  /**
   * 业务描述
   */
  bizDesc?: string;
  /**
   * 备注（模糊）
   */
  remark?: string;
};

export type StockPlatformBillTxWechatSearchDTO =
  CommonPlatformOriginalBillSearchDTO & {
    /**
     * 线上单号
     */
    onlineNo?: string;
    /**
     * 淘宝订单编号
     */
    platformOrderNo?: string;
    /**
     * 支付流水号
     */
    bizSerialNo?: string;
    /**
     * 入账时间
     */
    occurrenceTime?: string;
    /**
     * 收入金额
     */
    incomeAmount?: string;
    /**
     * 支出金额
     */
    spendAmount?: string;
    /**
     * 入账类型
     */
    bizType?: string;
    /**
     * 业务描述
     */
    bizDesc?: string;
    /**
     * 备注
     */
    remark?: string;
  };

export type StockPlatformBillJdDailySearchParams = CommonSearchParams & {
  /**
   * 结算时间开始
   */
  settlementTimeStart?: string;
  /**
   * 结算时间结束
   */
  settlementTimeEnd?: string;
  /**
   * 账期开始
   */
  billDateStart?: string;
  /**
   * 账期结束
   */
  billDateEnd?: string;
  /**
   * 线上单号列表
   */
  onlineNoList?: string[];
  /**
   * 线上单号查询类型，是否精确匹配（0：精确，1：模糊）
   */
  onlineNoListVagueType?: number;
  /**
   * 商户订单号列表
   */
  merchantOrderNoList?: string[];
  /**
   * 商户订单号查询类型，是否精确匹配（0：精确，1：模糊）
   */
  merchantOrderNoListVagueType?: number;
  /**
   * 订单编号列表
   */
  platformOrderNoList?: string[];
  /**
   * 订单编号查询类型，是否精确匹配（0：精确，1：模糊）
   */
  platformOrderNoListVagueType?: number;
  /**
   * 钱包结算备注
   */
  bizDesc?: string;
  /**
   * 备注（模糊）
   */
  remark?: string;
};

export type StockPlatformBillJdDailySearchDTO =
  CommonPlatformOriginalBillSearchDTO & {
    /**
     * 线上单号
     */
    onlineNo?: string;
    /**
     * 单据编号
     */
    extOrderNoOne?: string;
    /**
     * 订单编号
     */
    platformOrderNo?: string;
    /**
     * 商户订单号
     */
    merchantOrderNo?: string;
    /**
     * 单据类型
     */
    bizType?: string;
    /**
     * 商品编号
     */
    platformGoodsNo?: string;
    /**
     * 商品名称
     */
    platformGoodsName?: string;
    /**
     * 账单日期
     */
    extFieldOne?: string;
    /**
     * 费用结算时间
     */
    settlementTime?: string;
    /**
     * 费用发生时间
     */
    occurrenceTime?: string;
    /**
     * 费用项
     */
    bizAmountType?: string;
    /**
     * 收入金额
     */
    incomeAmount?: string;
    /**
     * 支出金额
     */
    spendAmount?: string;
    /**
     * 币种
     */
    extFieldTwo?: string;
    /**
     * 钱包结算备注
     */
    bizDesc?: string;
    /**
     * 备注
     */
    remark?: string;
    /**
     * 店铺号
     */
    extBizFieldTwo?: string;
    /**
     * 账户代码
     */
    account?: string;
  };

export type StockPlatformBillJdWalletSearchParams = CommonSearchParams & {
  /**
   * 结算时间开始
   */
  settlementTimeStart?: string;
  /**
   * 结算时间结束
   */
  settlementTimeEnd?: string;
  /**
   * 线上单号列表
   */
  onlineNoList?: string[];
  /**
   * 线上单号查询类型，是否精确匹配（0：精确，1：模糊）
   */
  onlineNoListVagueType?: number;
  /**
   * 商户订单号列表
   */
  merchantOrderNoList?: string[];
  /**
   * 商户订单号查询类型，是否精确匹配（0：精确，1：模糊）
   */
  merchantOrderNoListVagueType?: number;
  /**
   * 交易备注（模糊）
   */
  remark?: string;
};

export type StockPlatformBillJdWalletSearchDTO =
  CommonPlatformOriginalBillSearchDTO & {
    /**
     * 线上单号
     */
    onlineNo?: string;
    /**
     * 流水号
     */
    bizSerialNo?: string;
    /**
     * 交易订单号
     */
    platformOrderNo?: string;
    /**
     * 账户名称
     */
    account?: string;
    /**
     * 费用结算时间
     */
    settlementTime?: string;
    /**
     * 账单日期
     */
    extFieldOne?: string;
    /**
     * 商户订单号
     */
    merchantOrderNo?: string;
    /**
     * 备注
     */
    remark?: string;
    /**
     * 业务类型
     */
    bizType?: string;
    /**
     * 收入金额
     */
    incomeAmount?: string;
    /**
     * 支出金额
     */
    spendAmount?: string;
    /**
     * 账户余额
     */
    balance?: string;
    /**
     * 币种
     */
    extFieldTwo?: string;
    /**
     * 记账请求号
     */
    extOrderNoOne?: string;
    /**
     * 业务订单号
     */
    extOrderNoTwo?: string;
  };

export type StockPlatformBillPddBillSearchParams = CommonSearchParams & {
  /**
   * 结算时间开始
   */
  settlementTimeStart?: string;
  /**
   * 结算时间结束
   */
  settlementTimeEnd?: string;
  /**
   * 线上单号列表
   */
  onlineNoList?: string[];
  /**
   * 线上单号查询类型，是否精确匹配（0：精确，1：模糊）
   */
  onlineNoListVagueType?: number;
  /**
   * 商户订单号列表
   */
  merchantOrderNoList?: string[];
  /**
   * 商户订单号查询类型，是否精确匹配（0：精确，1：模糊）
   */
  merchantOrderNoListVagueType?: number;
  /**
   * 财务类型
   */
  bizAmountType?: string;
  /**
   * 账单类型
   */
  bizFundingChannel?: string;
  /**
   * 备注（模糊）
   */
  remark?: string;
};

export type StockPlatformBillPddBillSearchDTO =
  CommonPlatformOriginalBillSearchDTO & {
    /**
     * 商户订单号
     */
    merchantOrderNo?: string;
    /**
     * 线上单号
     */
    onlineNo?: string;
    /**
     * 账务类型
     */
    bizAmountType?: string;
    /**
     * 账单类型
     */
    bizFundingChannel?: string;
    /**
     * 发生时间
     */
    occurrenceTime?: string;
    /**
     * 收入金额
     */
    incomeAmount?: string;
    /**
     * 支出金额
     */
    spendAmount?: string;
    /**
     * 备注
     */
    remark?: string;
    /**
     * 业务描述
     */
    bizDesc?: string;
  };

export type StockPlatformBillDyBillSearchParams = CommonSearchParams & {
  /**
   * 结算时间开始
   */
  settlementTimeStart?: string;
  /**
   * 结算时间结束
   */
  settlementTimeEnd?: string;
  /**
   * 下单时间开始
   */
  occurrenceTimeStart?: string;

  /**
   * 下单时间结束
   */
  occurrenceTimeEnd?: string;
  /**
   * 线上单号列表
   */
  onlineNoList?: string[];
  /**
   * 线上单号查询类型，是否精确匹配（0：精确，1：模糊）
   */
  onlineNoListVagueType?: number;
  /**
   * 订单号列表
   */
  platformOrderNoList?: string[];
  /**
   * 订单号查询类型，是否精确匹配（0：精确，1：模糊）
   */
  platformOrderNoListVagueType?: number;
  /**
   * 动账摘要
   */
  bizType?: string;
  /**
   * 结算账户
   */
  bizFundingChannel?: string;
};

export type StockPlatformBillDyBillSearchDTO =
  CommonPlatformOriginalBillSearchDTO & {
    /**
     * 动账流水号
     */
    bizSerialNo?: string;
    /**
     * 订单号
     */
    platformOrderNo?: string;
    /**
     * 线上单号
     */
    onlineNo?: string;
    /**
     * 子订单号
     */
    extOrderNoOne?: string;
    /**
     * 商品ID
     */
    platformGoodsNo?: string;
    /**
     * 商品名称
     */
    platformGoodsName?: string;
    /**
     * 账务类型
     */
    bizAmountType?: string;
    /**
     * 结算时间
     */
    settlementTime?: string;
    /**
     * 动账摘要
     */
    bizType?: string;
    /**
     * 下单时间
     */
    occurrenceTime?: string;
    /**
     * 业务类型
     */
    extBizFieldOne?: string;
    /**
     * 达人ID
     */
    extFieldOne?: string;
    /**
     * 达人名称
     */
    extFieldTwo?: string;
    /**
     * 结算账户
     */
    bizFundingChannel?: string;
    /**
     * 动账场景
     */
    extBizFieldTwo?: string;
    /**
     * 备注
     */
    remark?: string;
    /**
     * 收入金额
     */
    incomeAmount?: string;
    /**
     * 支出金额
     */
    spendAmount?: string;
  };

export type StockPlatformBillKsGoodsPaymentSearchParams = CommonSearchParams & {
  /**
   * 结算时间开始
   */
  settlementTimeStart?: string;
  /**
   * 结算时间结束
   */
  settlementTimeEnd?: string;
  /**
   * 下单时间开始
   */
  occurrenceTimeStart?: string;
  /**
   * 下单时间结束
   */
  occurrenceTimeEnd?: string;
  /**
   * 线上单号列表
   */
  onlineNoList?: string[];
  /**
   * 线上单号查询类型，是否精确匹配（0：精确，1：模糊）
   */
  onlineNoListVagueType?: number;
  /**
   * 订单号列表
   */
  platformOrderNoList?: string[];
  /**
   * 订单号查询类型，是否精确匹配（0：精确，1：模糊）
   */
  platformOrderNoListVagueType?: number;
  /**
   * 资金渠道
   */
  bizFundingChannel?: string;
};

export type StockPlatformBillKsGoodsPaymentSearchDTO =
  CommonPlatformOriginalBillSearchDTO & {
    /**
     * 线上单号
     */
    onlineNo?: string;
    /**
     * 平台订单号
     */
    platformOrderNo?: string;
    /**
     * 业务类型
     */
    bizAmountType?: string;
    /**
     * 结算时间
     */
    settlementTime?: string;
    /**
     * 收入金额
     */
    incomeAmount?: string;
    /**
     * 支出金额
     */
    spendAmount?: string;
    /**
     * 订单创建时间
     */
    occurrenceTime?: string;
    /**
     * 商品ID
     */
    platformGoodsNo?: string;
    /**
     * 商品名称
     */
    platformGoodsName?: string;
    /**
     * 商品数量
     */
    platformGoodsCount?: number;
    /**
     * 达人ID
     */
    extFieldOne?: string;
    /**
     * 团长ID
     */
    extFieldTwo?: string;
    /**
     * MCN机构ID
     */
    extFieldThree?: string;
    /**
     * 佣金模式
     */
    extBizFieldOne?: string;
    /**
     * 结算规则
     */
    extBizFieldTwo?: string;
    /**
     * 资金渠道
     */
    bizFundingChannel?: string;
    /**
     * 备注
     */
    remark?: string;
    /**
     * 消费金信息
     */
    extFieldFour?: string;
  };

export type StockPlatformBillKsRefundSearchParams = CommonSearchParams & {
  /**
   * 退款成功时间开始
   */
  settlementTimeStart?: string;
  /**
   * 退款成功时间结束
   */
  settlementTimeEnd?: string;
  /**
   * 线上单号列表
   */
  onlineNoList?: string[];
  /**
   * 线上单号查询类型，是否精确匹配（0：精确，1：模糊）
   */
  onlineNoListVagueType?: number;
  /**
   * 订单号列表
   */
  platformOrderNoList?: string[];
  /**
   * 订单号查询类型，是否精确匹配（0：精确，1：模糊）
   */
  platformOrderNoListVagueType?: number;
  /**
   * 退款单号列表
   */
  extOrderNoOneList?: string[];
  /**
   * 退款单号查询类型，是否精确匹配（0：精确，1：模糊）
   */
  extOrderNoOneListVagueType?: number;
  /**
   * 资金渠道
   */
  bizFundingChannel?: string;
};

export type StockPlatformBillKsRefundSearchDTO =
  CommonPlatformOriginalBillSearchDTO & {
    /**
     * 线上单号
     */
    onlineNo?: string;
    /**
     * 退款成功时间
     */
    settlementTime?: string;
    /**
     * 收入金额
     */
    incomeAmount?: string;
    /**
     * 支出金额
     */
    spendAmount?: string;
    /**
     * 账务类型
     */
    bizAmountType?: string;
    /**
     * 退款扣款明细
     */
    extBizFieldOne?: string;
    /**
     * 订单号
     */
    platformOrderNo?: string;
    /**
     * 退款单号
     */
    extOrderNoOne?: string;
    /**
     * 退款申请时间
     */
    occurrenceTime?: string;
    /**
     * 商品ID
     */
    platformGoodsNo?: string;
    /**
     * 商品名称
     */
    platformGoodsName?: string;
    /**
     * 商品数量
     */
    platformGoodsCount?: number;
    /**
     * 渠道
     */
    bizFundingChannel?: string;
  };

export type StockPlatformBillKsWalletSearchParams = CommonSearchParams & {
  /**
   * 入账时间开始
   */
  occurrenceTimeStart?: string;
  /**
   * 入账时间结束
   */
  occurrenceTimeEnd?: string;
  /**
   * 线上单号列表
   */
  onlineNoList?: string[];
  /**
   * 线上单号查询类型，是否精确匹配（0：精确，1：模糊）
   */
  onlineNoListVagueType?: number;
  /**
   * 关联业务单号列表
   */
  extOrderNoOneList?: string[];
  /**
   * 关联业务单号查询类型，是否精确匹配（0：精确，1：模糊）
   */
  extOrderNoOneListVagueType?: number;
  /**
   * 描述
   */
  bizDesc?: string;
};

export type StockPlatformBillKsWalletSearchDTO =
  CommonPlatformOriginalBillSearchDTO & {
    /**
     * 线上单号
     */
    onlineNo?: string;
    /**
     * 业务流水号
     */
    bizSerialNo?: string;
    /**
     * 关联业务单号
     */
    extOrderNoOne?: string;
    /**
     * 入账时间
     */
    occurrenceTime?: string;
    /**
     * 收入金额
     */
    incomeAmount?: string;
    /**
     * 支出金额
     */
    spendAmount?: string;
    /**
     * 期末余额
     */
    balance?: string;
    /**
     * 业务类型
     */
    bizType?: string;
    /**
     * 业务描述
     */
    bizDesc?: string;
    /**
     * 备注
     */
    remark?: string;
  };

export type StockPlatformBillWxFlowsSearchParams = CommonSearchParams & {
  /**
   * 记账时间开始
   */
  occurrenceTimeStart?: string;
  /**
   * 记账时间结束
   */
  occurrenceTimeEnd?: string;
  /**
   * 线上单号列表
   */
  onlineNoList?: string[];
  /**
   * 线上单号查询类型，是否精确匹配（0：精确，1：模糊）
   */
  onlineNoListVagueType?: number;
  /**
   * 关联订单号列表
   */
  extOrderNoOneList?: string[];
  /**
   * 关联订单号查询类型，是否精确匹配（0：精确，1：模糊）
   */
  extOrderNoOneListVagueType?: number;
  /**
   * 动账类型
   */
  bizAmountType?: string;
  /**
   * 详情
   */
  bizDesc?: string;
};

export type StockPlatformBillWxFlowsSearchDTO =
  CommonPlatformOriginalBillSearchDTO & {
    /**
     * 线上单号
     */
    onlineNo?: string;
    /**
     * 流水单号
     */
    bizSerialNo?: string;
    /**
     * 记账时间
     */
    occurrenceTime?: string;
    /**
     * 收入金额
     */
    incomeAmount?: string;
    /**
     * 支出金额
     */
    spendAmount?: string;
    /**
     * 账户余额
     */
    balance?: string;
    /**
     * 动账类型
     */
    bizAmountType?: string;
    /**
     * 详情
     */
    bizDesc?: string;
    /**
     * 关联订单号
     */
    extOrderNoOne?: string;
    /**
     * 关联售后单号
     */
    extOrderNoTow?: string;
    /**
     * 关联提现单号
     */
    extBizFieldOne?: string;
    /**
     * 关联保单号
     */
    extBizFieldTwo?: string;
  };

export type StockPlatformBillOtherSearchParams = CommonSearchParams & {
  /**
   * 记账时间开始
   */
  occurrenceTimeStart?: string;
  /**
   * 记账时间结束
   */
  occurrenceTimeEnd?: string;
  /**
   * 线上单号列表
   */
  onlineNoList?: string[];
  /**
   * 线上单号查询类型，是否精确匹配（0：精确，1：模糊）
   */
  onlineNoListVagueType?: number;
  /**
   * 关联订单号列表
   */
  extOrderNoOneList?: string[];
  /**
   * 关联订单号查询类型，是否精确匹配（0：精确，1：模糊）
   */
  extOrderNoOneListVagueType?: number;
  /**
   * 动账类型
   */
  bizAmountType?: string;
  /**
   * 详情
   */
  bizDesc?: string;
};

export type StockPlatformBillOtherSearchDTO =
  CommonPlatformOriginalBillSearchDTO & {
    /**
     * 账单流水号
     */
    bizSerialNo?: string;
    /**
     * 商户订单号
     */
    merchantOrderNo?: string;
    /**
     * 线上单号
     */
    onlineNo?: string;
    /**
     * 商品名称
     */
    platformGoodsName?: string;
    /**
     * 到账时间
     */
    occurrenceTime?: string;
    /**
     * 收入金额
     */
    incomeAmount?: string;
    /**
     * 支出金额
     */
    spendAmount?: string;
    /**
     * 账户余额
     */
    balance?: string;
    /**
     * 账务类型
     */
    bizAmountType?: string;
    /**
     * 账单备注
     */
    remark?: string;
  };

export type StockPlatformBillStatisticsAmountParams =
  StockPlatformBillTxAlipaySearchParams &
    StockPlatformBillTxWechatSearchParams &
    StockPlatformBillJdDailySearchParams &
    StockPlatformBillJdWalletSearchParams &
    StockPlatformBillKsGoodsPaymentSearchParams &
    StockPlatformBillKsRefundSearchParams &
    StockPlatformBillKsWalletSearchParams &
    StockPlatformBillOtherSearchParams &
    StockPlatformBillPddBillSearchParams &
    StockPlatformBillDyBillSearchParams &
    StockPlatformBillWxFlowsSearchParams;

export type StockPlatformBillStatisticsAmountDTO = {
  totalIncome?: number;
  totalSpend?: number;
};

export type StockPlatformBillHandleDownloadParams = {
  type: number;
  subType?: number;
  shopId: string;
  startTime: string;
  endTime: string;
};

export type StockPlatformBillHandleDownloadDTO = {
  platformType: number;
  task: {
    taskId: string;
    progress: number;
  };
};

export type StockPlatformBillTaskProgressDTO = {
  platformLogoUrl?: string;
  shopName?: string;
  task: {
    progress: number;
    totalCount?: string;
    storageCount?: string;
    finished?: boolean;
  };
};

export type StockPlatformBillWriteCustomRemarkParams = {
  ids?: string[];
  updateCustomRemarkQuery?: StockPlatformBillStatisticsAmountParams;
  type: number;
  subType: number;
  append: boolean;
  content: string;
};

export type StockPlatformBillWriteCustomRemarkDTO = {
  totalCount: number;
  successCount: number;
  failCount: number;
  failDataList: {
    id: string;
    recordNo: string;
    message: string;
  }[];
};

export type StockPlatformBillImportParams = {
  fileUrl: string;
  fileSize: number;
  fileName: string;
  platformBillType: number;
  platformBillSubType: number;
  importType: number;
  adaptivePlatformImport: boolean;
};

export type StockPlatformBillDelParams = {
  type: number;
  subType: number;
  shopIdList?: string[];
  startGmtCreate?: string;
  endGmtCreate?: string;
  idList?: string[];
  deleteType?: number;
  query?: CommonRecord;
};

export type StockPlatformBillCategorySaveParams = {
  id?: string; // 编辑时传
  categoryName: string;
  platformBillType: number;
  platformBillSubType: number;
  platformType: number;
};

export type StockPlatformBillCategoryQueryParams = {
  /** 账单类别 */
  platformBillType?: number;
  /** 账单子类别 */
  platformBillSubType?: number;
  /** 平台类型 */
  platformType?: number;
  /** 是否返回[未处理]选项，为true时返回 */
  queryForSelect?: boolean;
};

export type StockPlatformBillCategoryDTO = {
  /** 账单项目名称 */
  categoryName: string;
  /** 账单项目id */
  id: string;
  /** 是否为系统默认账单项目 */
  sysDefault: boolean;
};

export type StockPlatformBillCategoryConditionDTO = {
  /** 1=满足; 2=并且; 3=或者 */
  conditionType: number;
  /** 各平台账单类型可选字段 */
  platformBillField: number;
  /** 1=包含; 2=以...开头; 3=以...结尾 */
  platformBillFieldType: number;
  platformBillFieldValue: {
    /** 1=满足; 2=并且; 3=或者 */
    conditionType: number;
    /** 规则描述 */
    fieldValue: string;
  }[];
};

export type StockPlatformBillCategoryConditionSaveParams = {
  /** 账单项目id */
  categoryId: string;
  /** 规则 */
  conditionList: StockPlatformBillCategoryConditionDTO[];
};

export type StockPlatformBillCategoryCollectParams = {
  /** 账单类别 */
  platformBillType: number;
  /** 账单子类别 */
  platformBillSubType: number;
  /** 1-到账时间。 2-拉取/导入时间 */
  dateQueryType: number; //
  /** 开始时间 */
  startTime: string;
  /** 结束时间 */
  endTime: string;
  /** 店铺 */
  shopIdList: string[];
  /** 账单项目 */
  categoryIdList: string[];
};

export type StockPlatformBillDeletesFailDTO = {
  success: number;
  fail: number;
  failList: { id: number; code: string; failureReason: string }[];
};
