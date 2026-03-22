export type PayCashierGetByCodeParams = {
  /** 收银台编码，finance-repay-pc */
  code: string;
  /** 交易单id */
  ids: string[];
};

export type PayCashierPayWayDTO = {
  /** 是否可用 */
  available?: boolean;
  /** 可用余额 */
  availableBalance?: string;
  /** 支付方式编码 */
  code?: string;
  /** 支付方式主键id */
  id?: string;
  /** 名称 */
  name?: string;
  /** 不可用原因 */
  reason?: string;
};

export type PayCashierGetByCodeDTO = {
  /** 商品名称 */
  goodsName: string;
  /** 收银台主键id */
  id: string;
  /** 支付方式列表 */
  payWayList: PayCashierPayWayDTO[];
  /** 总金额 */
  totalAmount: string;
};

export type PayCashierPayParams = {
  /** 交易单id */
  ids: string[];
  /** 支付密码 */
  payPassword: string;
  /** 支付方式编码 */
  payWayCode: string;
  /** 总金额 */
  totalAmount: string;
};
