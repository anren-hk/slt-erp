import type { CommonTableRequestParams } from '../common.types';

export type BasicOpeningAccountPageQueryParams = CommonTableRequestParams & {
  /**
   * 是否启用 0 禁用 1 启用
   */
  enable?: boolean;
  /**
   * 结算账户名称
   */
  settleAccountName?: string;
  /**
   * 结算账户编码
   */
  settleAccountNo?: string;
  /**
   * 结算账户类型(1=现金、2=银行、3=支付宝、4=微信、0=其它)
   */
  settleAccountType?: SettleAccountTypeEnum;
  /**
   * 结算方式id
   */
  settleTypeConfigId?: string;
  tenantId?: string;
};

export type OpeningAccountVO = {
  /**
   * 银行开户名
   */
  bankAccountName?: string;
  /**
   * 银行开户行
   */
  bankName?: string;
  /**
   * 银行账号
   */
  bankNo?: string;
  /**
   * 是否启用 0 禁用 1 启用
   */
  enable?: boolean;
  /**
   * 结算账户id
   */
  financeSettleAccountId?: string;
  id: string;
  /**
   * 期初账户余额
   */
  openingAccount?: string;
  /**
   * 结算账户名称
   */
  settleAccountName?: string;
  /**
   * 结算账户编码
   */
  settleAccountNo?: string;
  /**
   * 结算账户类型(1=现金、2=银行、3=支付宝、4=微信、0=其它)
   * 默认值-1
   */
  settleAccountType?: SettleAccountTypeEnum;
  settleAccountTypeName?: string;
  /**
   * 结算方式id
   */
  settleTypeConfigId?: string;
  settleTypeConfigName?: string;
};

export enum SettleAccountTypeEnum {
  '现金' = 1,
  '银行' = 2,
  '支付宝' = 3,
  '微信' = 4,
  '其它' = 0,
}

export type BasicOpeningAccountUpdateParams = {
  id: string;
  /**
   * 期初账户余额
   */
  openingAccount: number;
};
