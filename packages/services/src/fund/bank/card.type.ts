export type FundBankCardBindParams = {
  /** 开户支行银行编号 */
  bankAccountName?: string;
  /** 银行账号/户 */
  bankAccountNo?: string;
  /** 开户银行 */
  bankName?: string;
  /** 开户支行Id */
  subBankId?: string;
  /** 开户支行名称 */
  subBankName?: string;
};

export type FundBankSelectDTO = {
  /**  */
  key: string;
  /**  */
  value: string;
};
