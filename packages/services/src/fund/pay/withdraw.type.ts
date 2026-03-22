import type { PayMemberBankCardDTO } from './member.type';

export type FundPayWithdrawApplyInfoDTO = {
  /** 可用余额 */
  availableBalance?: string;
  /** 脱敏后的账户名字 */
  realName?: string;
  /** 手机号 */
  mobile?: string;
  /** 提现规则 */
  withdrawRule?: number[];
  /** 提现规则名称 */
  withdrawRuleName?: string[];
  /** 银行卡列表 */
  memberBankCardList?: PayMemberBankCardDTO[];
};

export type FundPayWithdrawRuleDTO = {
  /** 收费费率 */
  chargeFee: string;
  /** 单日限额 单位：万元 */
  dailyLimit: number;
  /** 最高收费 */
  maxCharge: string;
  /** 最低收费 */
  minCharge: string;
  /** 单笔限额 单位：万元 */
  singleLimit: number;
  /** T+0是否免费 */
  t0Free: boolean;
  /** 收费规则 */
  withdrawRule: number[];
  /** 收费规则名称 */
  withdrawRuleName: string[];
};

export type FundPayWithdrawFeeParams = {
  /** 提现金额 */
  amount?: number | string;
  /** 是否全部提现 */
  wholeWithdraw: boolean;
};

export type FundPayWithdrawFeeDTO = {
  /** 提现金额 */
  amount: string;
  /** 服务费 */
  charge: string;
  /** 最多可提现金额 */
  maxAmount: string;
  /** 最多提现时对应的服务费 */
  maxCharge: string;
  /** 是否超过可提现金额 */
  overLimit: boolean;
  /** 付费总额 */
  totalAmount: string;
};

export type FundPayWithdrawApplyParams = {
  /** 提现金额 */
  amount?: string;
  /** 服务费 */
  charge?: string;
  /** 绑定银行卡主键id */
  memberBankCardId: string;
  /** 提现类型 */
  withdrawType: number;
};

export type FundPayWithdrawApplyDTO = {
  /** 金额 */
  amount: string;
  /** 可用余额 */
  availableBalance: string;
  /** 账号 */
  bankAccount: string;
  /** 银行icon */
  bankIcon: string;
};
