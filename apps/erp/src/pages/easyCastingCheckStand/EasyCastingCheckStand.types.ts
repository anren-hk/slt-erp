export type CheckStandPayWayDTO = {
  /** 是否可用 */
  available?: boolean;
  /** 可用余额 */
  availableBalance?: string;
  /** 支付方式编码 */
  code?: string;
  /** 支付方式主键id */
  id: string;
  /** 支付方式idValue */
  idValue: string;
  /** 支付方式名称 */
  name?: string;
  /** 不可用原因 */
  reason?: string;
};

export type CheckStandTradeInfoDTO = {
  /** 商品名称 */
  goodsName: string;
  /** 收银台主键id */
  id: number;
  /** 总金额(千分位元) */
  totalAmount: string;
  /** 支付方式列表 */
  payWayList: CheckStandPayWayDTO[];
};
