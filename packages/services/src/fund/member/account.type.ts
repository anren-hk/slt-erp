export type MemberAccountJourListPageParams = {
  /** 生成流水时间 */
  createStartTime?: string;
  /** 创建结束时间 */
  createEndTime?: string;
  /** 交易类型 */
  tradeType?: number;
  /** 交易方 */
  tradeUserId?: number;
  /** 交易方userId */
  tradeUserIds?: string[];
  /** 金额开始 */
  amountStart?: number;
  /** 金额结束 */
  amountEnd?: number;
  /** 订单id外部单号 */
  outTradeNo?: string;
  /** 备注 */
  remark?: string;
  /** 流水类型 */
  jourType?: number;
  /** 租户Id */
  tenantId?: number;
  /** 账户id */
  memberAccountId?: number;
};

export type MemberAccountJourListPageDTO = {
  id: string;
  traceId: string;
  /** 创建时间 */
  gmtCreate?: string;
  /** 修改时间 */
  gmtModified?: string;
  /** 帐户id */
  memberAccountId?: number;
  /** 帐户类型 */
  accountType?: number;
  /** 流水类型，1=充值 ，2=提现，3=转账，4=订单退款 */
  tradeType?: number;
  /** 交易类型名称 */
  tradeTypeName?: string;
  /** 记账类型，1=IN=入账，2=OUT=出帐 */
  jourType?: number;
  /** 记账类型名称 */
  jourTypeName?: string;
  /** 交易方会员id */
  tradeUserId?: number;
  /** 商品名称 */
  goodsName?: string;
  /** 交易金额 收支金额 */
  amount?: string;
  /** 交易后余额，本期余额=本期可用余额+冻结余额 */
  balance?: number;
  /** 账户余额 交易后可用余额 */
  availableBalance?: number;
  /** 备注说明 */
  remark?: string;
  /** 客户名称 */
  tradeUserName?: string;
  /** 流水订单号 */
  outTradeNo?: string;
};

export type MemberAccountJourAmountSumDTO = {
  /** 收入-总金额 */
  totalInAmount?: string;
  /** 收入-总笔数 */
  totalInCount?: number;
  /** 支出-总金额 */
  totalOutAmount?: string;
  /** 支出-总笔数 */
  totalOutCount?: number;
};

export type FundMemberSelectDTO = {
  traceId: string;
  key: string;
  value: string;
  extra?: string;
};
