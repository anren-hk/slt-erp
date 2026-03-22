export type PlatformStatementPageDataParams = {
  /** 账单结束时间 */
  billTimeEnd?: string;
  /** 账单开始时间 */
  billTimeStart?: string;
  /** 交易完成结束时间 */
  completeTimeEnd?: string;
  /** 交易完成开始时间 */
  completeTimeStart?: string;
  /** 创建结束时间 */
  createTimeEnd?: string;
  /** 创建开始时间 */
  createTimeStart?: string;
  /** 发货结束时间 */
  deliveryTimeEnd?: string;
  /** 发货开始时间 */
  deliveryTimeStart?: string;
  /** 是否多期账单 1：是 2：否 */
  multiperiod?: number;
  /** 付款结束时间 */
  payTimeEnd?: string;
  /** 付款开始时间 */
  payTimeStart?: string;
  /** 备注 */
  remark?: string;
  /** 店铺id */
  shopIdList?: number[];
  /** 原始订单号 */
  sourceExtOriginalIdList?: string[];
  /** 对账状态 1：未对账 2：已对账 3：对账有差异 */
  statementStatusList?: number[];
  /** 类型 1：销售 2：售后 */
  statementType?: number;
  /** 线上交易状态 5:已发货 6:交易完成 */
  tradeStatusList?: number[];
  /** 核销状态 1：待核销 2：已核销 */
  writeOffStatus?: number;
};

export type PlatformStatementPageDataDTO = {
  id: string;
  /** 订单/售后金额 */
  amount?: number;
  /** 金额差异 */
  amountDifference?: number;
  /** 账单金额 */
  billAmount?: number;
  /** 账单时间 */
  billTime?: string;
  /** 平台订单号/平台售后单号 */
  extOriginalId?: string;
  /** 核销单号-关联的财务账单编号 */
  financeBillNo?: string;
  /** 备注 */
  remark?: string;
  /** 店铺logo */
  shopLogoUrl?: string;
  /** 店铺名称 */
  shopName?: string;
  /** 对账方式 1：手工对账 2：系统对账 */
  statementSourceType?: number;
  /** 对账状态 1：未对账 2：已对账 3：对账有差异 */
  statementStatus?: number;
  /** 类型 1：销售 2：售后 */
  statementType?: number;
  /** 线上交易状态 5-已发货 6-交易完成 */
  tradeStatus?: number;
  /** 核销金额 */
  writeOffAmount?: number;
  /** 核销状态 1：未核销 2：已核销 3：核销失败 */
  writeOffStatus?: number;
  /** 核销时间 */
  writeOffTime?: string;
  /** 核销方式 1：手工核销 2：系统核销 */
  writeOffType?: number;
  /** 是否多期账单 */
  multiperiod?: number;
};

export type PlatformStatementErrorRangeConfigDTO = {
  /** 误差范围最大值 */
  amountErrorRangeMax?: number;
  /** 误差范围最小值 */
  amountErrorRangeMin?: number;
};

export type PlatformStatementRuleListDTO = {
  id?: string;
  /** 平台类型 */
  platformType?: number;
  /** 平台标识 1、淘系列 2、京东 3、拼多多 4、抖音 5、快手 6、微信  */
  platformBillType?: number;
  /** 售后类型账单项目规则  */
  afterSaleCategoryList?: {
    categoryId: string;
    categoryName: string;
  }[];
  /** 销售类型账单项目规则  */
  saleCategoryList?: {
    categoryId: string;
    categoryName: string;
  }[];
};

export type PlatformStatementRuleParams = {
  /** 平台标识 1、淘系列 2、京东 3、拼多多 4、抖音 5、快手 6、微信  */
  platformBillType?: number;
  /** 售后类型账单项目规则  */
  afterSaleCategoryIdList?: string[];
  /** 销售类型账单项目规则  */
  saleCategoryIdList?: string[];
};

export type PlatformStatementSumDTO = {
  /** 实际应收 */
  actualReceivable?: number;
  /** 售后金额 */
  afterSaleAmount?: number;
  /** 账单金额 */
  billAmount?: number;
  /** 订单金额 */
  orderAmount?: number;
  /** 订单笔数 */
  orderCount?: number;
  /** 交易收入 */
  tradeIncome?: number;
  /** 交易退款 */
  tradeRefund?: number;
  /** 未核销金额 */
  unWriteOffAmount?: number;
  /** 未核销笔数 */
  unWriteOffCount?: number;
  /** 对账有差异造成未核销 */
  unWriteOffDifference?: number;
  /** 平台未打款造成未核销 */
  unWriteOffPlatformNotPaid?: number;
  /** 已核销金额 */
  writeOffAmount?: number;
  /** 已核销笔数 */
  writeOffCount?: number;
};

export type PlatformStatementReceiveDetailDTO = {
  id: string;
  /** 订单金额/售后金额 */
  amount?: number;
  /** 类型 1：销售 2：售后 */
  detailType?: number;
  /** 内部订单号/售后订单号 */
  orderId?: string;
  /** 订单状态 */
  orderStatus?: number;
  /** 订单状态描述 */
  orderStatusDesc?: string;
  /** 平台原始金额 */
  platformAmount?: number;
  /** 原始订单号/线上售后单号 */
  sourceExtOriginalId?: string;
};

export type PlatformStatementBillDetailDTO = {
  id: string;
  /** 金额 */
  amount?: number;
  /** 业务描述 */
  bizDesc?: string;
  /** 账单项目 */
  categoryId?: number;
  /** 账单项目描述 */
  categoryName?: string;
  /** 自定义备注 */
  customRemark?: string;
  /** 账单方向 1:支出;2:收入 */
  direction?: number;
  /** 账单方向 1:支出;2:收入 */
  directionDesc?: string;
  /** 发生日期 */
  occurrenceTime?: string;
  /** 账单记录编号 */
  recordNo?: string;
  /** 备注 */
  remark?: string;
};

export type PlatformStatementWriteCustomRemarkParams = {
  /** 是否追加  */
  append?: boolean;
  /** 自定义备注内容  */
  content: string;
  /** 勾选的id  */
  ids?: string[];
  /** 更新类型 0：对勾选数据 1：对查询数据  */
  updateType?: number;
  /** 查询条件  */
  param?: PlatformStatementPageDataParams;
};
