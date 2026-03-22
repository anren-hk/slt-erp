/** 提现规则 */
export enum WithdrawRuleEnum {
  'T+0提现' = 0,
  'T+1提现' = 1,
}

/** 到账时间 */
export enum ArrivalTimeEnum {
  /** 当日24点前到账 */
  Today = 'today',
  /** 下个工作日24点前到账 */
  NextDay = 'nextDay',
}

/** 提现弹窗调用页面code */
export enum WithdrawCalledPageCode {
  AccountCenter = 'accountCenter',
  DistributionAmountsMgmt = 'distributionAmountsMgmt',
}
