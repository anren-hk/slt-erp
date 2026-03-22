/** 账户中心-绑定银行卡 */
export type PayMemberBankCardDTO = {
  /** 银行卡id */
  id: string;
  /** 账户名字 */
  bankAccountName?: string;
  /** 银行账号  */
  bankAccountNo?: string;
  /** 开户银行简码 */
  bankCode?: string;
  /** 银行名字 */
  bankName?: string;
  /** 银行账户类型 */
  cardType?: number;
  /** 是否默认卡 */
  defaultCard?: boolean;
  /** 银行icon */
  icon?: string;
  /** 开户支行名称 */
  subBankName?: string;
  /** 开户支行的联行号 */
  unionSubBankCode?: string;
};

/** 账户中心信息 */
export type PayMemberCenterInfoDTO = {
  id: string;
  /** 可用余额 */
  balance?: string;
  /** 绑定银行卡list */
  bankCards?: PayMemberBankCardDTO[];
  /** 电子银行账号 */
  channelBankAccountNo?: string;
  /** 电子银行支行名称 */
  channelSubBankName?: string;
  /** 冻结余额 */
  frozenBalance?: string;
  /** 法人证件详细地址 */
  legalPersonAddress?: string;
  /** 法人证件有效期结束日期 */
  legalPersonCardExpirationEndDate?: string;
  /** 法人证件有效期开始日期 */
  legalPersonCardExpirationStartDate?: string;
  /** 法人证件号 */
  legalPersonCardNo?: string;
  /** 法人证件签发机关 */
  legalPersonCardSignOrganization?: string;
  /** 法人证件类型 */
  legalPersonCardType?: number;
  /** 法人真实姓名 */
  legalPersonRealName?: string;
  /** 法人性别 */
  legalPersonSex?: number;
  /** 会员编号 */
  memberCode?: string;
  /** 会员类型 */
  memberType?: number;
  /** 注册用户的手机号 */
  mobile?: string;
  /** 是否需要银企对账 */
  needBankAgreement?: boolean;
  /** 支付密码状态 */
  payPasswordStatus?: number;
  /** 实名主体名字 */
  realName?: string;
  /** 待结算可用余额 */
  settleBalance?: string;
  /** 是否需要展示分销资金管理 */
  showDistributionAmountManage?: boolean;
  /** 租户id */
  userId?: string;
  /** 注册用户的简称 */
  userName?: string;
  /** 会员实名认证状态 */
  verificationStatus?: number;
  /** 会员实名认证类型，1=PERSON=个人，2=ENTER=企业 */
  verificationType?: number;
};

export type PayMemberCenterRechargeDTO = {
  /** 可用余额 */
  availableBalance: string;
  /** 银行 */
  bankSubName: string;
  /** 电子账户号 */
  channelBankAccountNo: string;
  /** 手机号 */
  mobile: string;
  /** 实名名字 */
  realName: string;
};

export type PayMemberCenterVerificationSubmitParams = {
  /** 受益人 */
  beneficiary: string;
  /** 企业地址 */
  enterpriseLicenseAddress: string;
  /** 营业执照号 */
  enterpriseLicenseCode: string;
  /** 经营范围 */
  enterpriseLicenseContent: string;
  /** 执照有效期-结束日期 */
  enterpriseLicenseExpirationEndDate: string;
  /** 执照有效期-开始日期 */
  enterpriseLicenseExpirationStartDate: string;
  /** 营业执照照片 */
  enterpriseLicensePic: string;
  /** 企业名称 */
  enterpriseName: string;
  /** 法人地址 */
  legalPersonAddress: string;
  /** 法人证件照正面 */
  legalPersonCardFrontPic: string;
  /** 法人证件照反面 */
  legalPersonCardBackPic: string;
  /** 法人身份证有效期-结束日期 */
  legalPersonCardExpirationEndDate: string;
  /** 法人身份证有效期-开始日期 */
  legalPersonCardExpirationStartDate: string;
  /** 法人身份证号 */
  legalPersonCardNo: string;
  /** 法人证件签发机关 */
  legalPersonCardSignOrganization: string;
  /** 法人姓名 */
  legalPersonRealName: string;
  /** 法人性别，1:男，2:女 */
  legalPersonSex: number;
  /** 出版物经营许可证照片 */
  publicationLicensePic: string;
  /** 企业名称 */
  realName: string;
  /** 基本存款账户编号 */
  savingAccountCode: string;
};

export type PayMemberCenterVerificationDTO = {
  /** 二维码链接 */
  codePath?: string;
  /** 企业名字 */
  enterpriseName: string;
  /** 是否过期 */
  expire: boolean;
  /** 失败原因 */
  failReason?: string;
  /** 法人名字 */
  legalPersonRealName: string;
  /** 实名状态，0:未认证，1:认证通过；2:开户失败；3:开户中，待预校验完成；4:开户成功，待确认授权支付协议；5:开户中，预校验成功；6:开户中，预校验失败 */
  status: number;
};
