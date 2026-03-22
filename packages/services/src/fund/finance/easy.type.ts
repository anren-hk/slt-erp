export type FinanceEasyInvestInfoDTO = {
  id: string;
  /** 已审核额度 */
  checkedLimit: string;
  /** 授信状态 1-未申请，2-审核中，3-正常，4-使用中，5-冻结，6-审核驳回 */
  creditStatus: number;
  /** 是否有逾期 */
  hasOverdue: boolean;
  /** 提额状态 1-未申请，2-审核中 3-已审核 */
  increaseLimitStatus: number;
  /** 最近7天待还金额 */
  lastSevenDayWaitRepaymentFee: string;
  /** 可借金额 */
  loanableAmount: string;
  /** 手机号 */
  mobile: string;
  /** 剩余额度 */
  remainLimit: string;
  /** 已使用额度 */
  usedLimit: string;
  /** 全部待还金额 */
  waitRepaymentFee: string;
};

export type FinanceEasyInvestApplyParams = {
  /** 授信类型 1-授信申请 2-提升额度 */
  creditType: number;
  /** 清结算渠道层实名id */
  payChannelMemberId: string;
  /** 清结算实名名字 */
  payRealName: string;
  /** 店铺id */
  shopId: string;
  /** 店铺名字 */
  shopName: string;
  /** 店铺平台类型 */
  shopType: number;
};

export type FinanceEasyInvestPageRepayPlanParams = {
  needHandleBatchQuery?: boolean;
  offset?: number;
  /** 是否坏账 */
  badLoan?: boolean;
  /** 账单日结束 */
  billingDateEnd?: string;
  /** 账单日开始 */
  billingDateStart?: string;
  /** 是否逾期 */
  overdue?: boolean;
  /** 账单状态 */
  repayStatus?: number;
  /** 账单状态list，传 1,3,4 */
  repayStatuses?: number[];
};

export type FinanceEasyInvestPageRepayPlanDTO = {
  id: string;
  /** 合同编号 */
  applyCode?: string;
  /** 账单日 */
  billingDate?: string;
  /** 借款订单id */
  financeLoanApplyRecordId?: string;
  /** 借款产品名称 */
  financeProductName?: string;
  /** 创建时间 */
  gmtCreate?: string;
  /** 最晚还款日 */
  lastRepayDate?: string;
  /** 合同状态 */
  loanStatus?: number;
  /** 放款时间 */
  loanTime?: string;
  /** 是否逾期 */
  overdue?: boolean;
  /** 剩余本金 */
  remainderPrincipal?: number;
  /** 剩余应还总金额 */
  remainderRepayAmount?: string;
  /** 剩余应还利息 */
  remainderRepayInterest?: number;
  /** 剩余应还罚息 */
  remainderRepayInterestPenaltyAmount?: number;
  /** 剩余应还服务费 */
  remainderRepayServiceAmount?: number;
  /** 状态 1-待还款 2-已还款 3-已逾期 4-已坏账 */
  repayStatus?: number;
  /** 总的应还本金 */
  totalPrincipal?: number;
};

export type FinanceEasyInvestPageRepayPlanStatisticalParams = {
  needHandleBatchQuery?: boolean;
  offset?: number;
  /** 是否坏账 */
  badLoan?: boolean;
  /** 账单日结束 */
  billingDateEnd?: string;
  /** 账单日开始 */
  billingDateStart?: string;
  /** 是否逾期 */
  overdue?: boolean;
  /** 账单状态 */
  repayStatus?: number;
  /** 账单状态list，传 1,3,4 */
  repayStatuses?: number[];
};

export type FinanceEasyInvestPageRepayPlanStatisticalDTO = {
  /** 总待还金额 */
  totalAmount?: string;
  /** 总待还笔数 */
  totalCount?: string;
};

export type FinanceEasyInvestPageApplyRecordParams = {
  needHandleBatchQuery?: boolean;
  offset?: number;
  /** 结束时间 */
  createEnd?: string;
  /** 开始时间 */
  createStart?: string;
  /** 借款单状态 */
  loanStatus?: number;
  /** 借款单状态list */
  loanStatuses?: number[];
};

export type FinanceEasyInvestPageApplyRecordDTO = {
  id: string;
  /** 贷款合同编号 */
  applyCode?: string;
  /** 申请时间 */
  applyTime?: string;
  /** 账单日 */
  billingDate?: string;
  /** 合同到期日 */
  contractDeadlineDate?: string;
  /** 电子合同 */
  contractUrl?: string;
  /** 每日计息-应还总额 */
  dailyRepayAmount?: number;
  /** 每日计息-应还利息 */
  dailyRepayInterest?: number;
  /** 授信表主键id */
  financeCreditId?: number;
  /** 金融产品名字 */
  financeProductName?: string;
  /** 创建时间 */
  gmtCreate?: string;
  /** 修改时间 */
  gmtModified?: string;
  /** 计息规则 放款x日开始计息 */
  interestAccrualRule?: number;
  /** 日息-最小单位十万分之一 */
  interestDailyRate?: number;
  /** 年利率 */
  interestRate?: number;
  /** 合同状态 1-正常 2-逾期 3-坏账 4-已结清 5-未生效 */
  loanStatus?: number;
  /** 贷款期限（月） */
  loanTerm?: string;
  /** 放款时间 */
  loanTime?: string;
  /** 贷款类型 对应产品名称 */
  loanType?: string;
  /** 逾期本金 */
  overduePrincipal?: number;
  /** 已还本金 */
  repaidPrincipal?: number;
  /** 还款方式 1-先息后本 2-利随本清 3-按月付息到期还本 4-等额本息 5-固定日还息到期还本 6-等额本金 */
  repayType?: number;
  /** 服务费 */
  serviceAmount?: number;
  /** 总本金 */
  totalPrincipal?: number;
  /** 总应还金额-包含剩余本金、利息、罚息 */
  totalRepayAmount?: number;
  /** 总应还利息-含利息和罚息 */
  totalRepayInterest?: number;
  /** 客户端合同状态 */
  viewLoanStatus?: number;
  /** 客户端合同状态 */
  viewLoanStatusName?: string;
};

export type FinanceEasyInvestPageRepayRecordParams = {
  needHandleBatchQuery?: boolean;
  /** 还款结束时间 */
  repayEndTime?: string;
  /** 还款开始时间 */
  repayStartTime?: string;
};

export type FinanceEasyInvestPageRepayRecordDTO = {
  id: string;
  /** 借款单号 */
  financeApplyCode?: string;
  /** 借款时间 */
  financeLoanTime?: string;
  /** 产品名称 */
  financeProductName?: string;
  /** 创建时间 */
  gmtCreate?: string;
  /** 修改时间 */
  gmtModified?: string;
  /** 还款类型：1-正常还款 2-逾期还款 3-退款代还 */
  loanRepayType?: number;
  /** 还款类型 */
  loanRepayTypeName?: string;
  /** 是否逾期 0-否 1-是 */
  overdue?: boolean;
  /** 还款金额 */
  repayAmount?: number;
  /** 自动还款 0-否 1-是 */
  repayAuto?: boolean;
  /** 还款利息 */
  repayInterest?: number;
  /** 还款罚息 */
  repayInterestPenaltyAmount?: number;
  /** 还款方式 1-余额划扣 */
  repayMode?: number;
  /** 还款方式 1-余额划扣 */
  repayModeName?: string;
  /** 还款本金 */
  repayPrincipal?: number;
  /** 流水号 */
  serialNumber?: string;
  /** 租户id */
  userId?: number;
};

export type FinanceEasyInvestApplyRecordDetailDTO = {
  /** 借款合同id */
  id: string;
  /** 合同编号 */
  applyCode: string;
  /** 申请时间 */
  applyTime: string;
  /** 账单日 */
  billingDate: string;
  /** 截止日 */
  contractDeadlineDate: string;
  /** 电子合同地址 */
  contractUrl: string;
  /** 每日计息-金额 */
  dailyRepayAmount: string;
  /** 每日计息-利息 */
  dailyRepayInterest: string;
  /** 授信id */
  financeCreditId: string;
  /** 产品名称 */
  financeProductName: string;
  /** 创建时间 */
  gmtCreate: string;
  /** 更新时间 */
  gmtModified: string;
  /** 计息规则 */
  interestAccrualRule: number;
  /** 日利率 */
  interestDailyRate: string;
  /** 年利率 */
  interestRate: string;
  /** 合同状态 */
  loanStatus: number;
  /** 合同状态 */
  loanStatusName: string;
  /** 账单期数 */
  loanTerm: string;
  /** 授信时间 */
  loanTime: string;
  /** 类型 */
  loanType: string;
  /** 逾期本金 */
  overduePrincipal: string;
  /** 已还本金 */
  repaidPrincipal: string;
  /** 还款方式 */
  repayType: number;
  /** 还款方式 */
  repayTypeName: string;
  /** 服务费 */
  serviceAmount: string;
  /** 总本金 */
  totalPrincipal: string;
  /** 总应还金额 */
  totalRepayAmount: string;
  /** 总应还利息 */
  totalRepayInterest: string;
  /** 合同状态 */
  viewLoanStatus: number;
  /** 合同状态 */
  viewLoanStatusName: string;
};

export type FinanceEasyInvestAssignPlanRepayParams = {
  ids?: string[];
  financeLoanApplyRecordId?: string;
  totalRemainAmount: number;
};

export type FinanceEasyInvestPageCreditDetailDTO = {
  id: string;
  /** 申请时间 */
  applyTime: string;
  /** 审核后额度 */
  checkedLimit: string;
  /** 备注 */
  checkRemark: string;
  /** 审核时间 */
  checkTime: string;
  /** 审核人 */
  checkUserName: string;
  /** 状态 */
  creditStatus: number;
  /** 状态 */
  creditStatusName: string;
  /** 授信类型 */
  creditType: number;
  /** 授信类型 */
  creditTypeName: string;
  /** 过期时间 */
  expireTime: string;
  /** 实名名字 */
  payRealName: string;
  /** 店铺名字 */
  shopName: string;
};

export type FinanceEasyInvestRateDTO = {
  id: string;
  /** 授信主键id */
  financeCreditId: string;
  /** 产品编码 */
  financeProductCode: string;
  /** 日利率 */
  interestDailyRate: string;
  /** 年利率 */
  interestRate: string;
};

export type FinanceEasyInvestInterestCalculateDTO = {
  /** 月利息 */
  monthlyInterest: string;
  /** 日利息 */
  dailyInterest: string;
};

export type FinanceEasyInvestInterestCalcParams = {
  /** 日利率 */
  dailyRate: string;
  /** 金额 */
  loanAmount: string | number;
};
