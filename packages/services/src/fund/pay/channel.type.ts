export type PayChannelMemberDTO = {
  /** 企业id */
  payChannelMemberId: string;
  /** 企业名字 */
  payRealName: string;
  /** 企业地址 */
  enterpriseLicenseAddress?: string;
  /** 营业执照号 */
  enterpriseLicenseCode?: string;
  /** 经营范围 */
  enterpriseLicenseContent?: string;
  /** 执照有效期-结束日期 */
  enterpriseLicenseExpirationEndDate?: string;
  /** 执照有效期-开始日期 */
  enterpriseLicenseExpirationStartDate?: string;
  /** 营业执照照片 */
  enterpriseLicensePic?: string;
  /** 法人地址 */
  legalPersonAddress?: string;
  /** 身份证照片-国徽面 */
  legalPersonCardFrontPic?: string;
  /** 身份证照片-人像面 */
  legalPersonCardBackPic?: string;
  /** 身份证有效期-结束日期 */
  legalPersonCardExpirationEndDate?: string;
  /** 身份证有效期-开始日期 */
  legalPersonCardExpirationStartDate?: string;
  /** 法人身份证号 */
  legalPersonCardNo?: string;
  /** 签发机构 */
  legalPersonCardSignOrganization?: string;
  /** 法人姓名 */
  legalPersonRealName?: string;
  /** 法人性别 */
  legalPersonSex?: string;
};

export type PayChannelShopDTO = {
  /** 店铺id */
  shopId: string;
  /** 店铺名称 */
  shopName: string;
  /** 平台类型 */
  platformType: number;
  /** 授权到期时间 */
  authExpireTime?: string;
  /** 卖家账号 */
  extShopId?: string;
  /** 平台类型名称 */
  platformTypeName?: string;
};
