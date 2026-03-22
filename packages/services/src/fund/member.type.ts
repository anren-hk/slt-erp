export type MemberEditPayPasswordParams = {
  /** 校验密码 */
  checkPassword: string;
  /** 新密码 */
  newPayPassword: string;
  /** 旧密码 */
  oldPayPassword: string;
  /** 验证码 */
  validCode: string;
};

export type MemberFindPayPasswordCheckParams = {
  /** 证件号码 */
  cardNo: string;
  /** 实名名称 */
  realName: string;
  /** 验证码 */
  validCode: string;
};

export type MemberFindPayPasswordParams = {
  /** 身份证号码 */
  cardNo: string;
  /** 实名名称 */
  realName: string;
  /** 验证码 */
  validCode: string;
  /** 校验密码 */
  checkPassword: string;
  /** 新密码 */
  newPayPassword: string;
};

export type MemberDistributionAccountDTO = {
  id: string;
  /** 可用余额 */
  availableBalance?: number;
  /** 企业名字 */
  bindAcctName?: string;
  /** 账号 */
  bindAcctNo?: string;
  /** 是否核心供应商/默认账户 */
  defaultAccount?: number;
  /** 划拨比例 */
  distributionRatio?: number;
  /** 系统记录的余额 */
  systemBalance?: number;
};

export type MemberDistributionPayJourPageDTO = {
  id: string;
  /** 创建时间 */
  gmtCreate?: string;
  /** 交易类型 */
  tradeType?: number;
  /** 交易类型名称 */
  tradeTypeName?: string;
  /** 交易方 */
  tradeChannelAccountName?: string;
  /** 商品名称 */
  goodsName?: string;
  /** 收支金额 */
  tradeAmount?: string;
  /** 账户余额 */
  availableBalance?: number;
};
