import type { PayMemberCenterVerificationSubmitParams } from './pay/member.type';

export type AnonOcrBusinessLicenseDTO = {
  /** 营业场所/住所 */
  businessAddress: string;
  /** 经营范围 */
  businessScope: string;
  /** 组成形式 */
  companyForm: string;
  /** 营业名称 */
  companyName: string;
  /** 类型 */
  companyType: string;
  /** 统一社会信用代码 */
  creditCode: string;
  /** 法人/负责人 */
  legalPerson: string;
  /** 注册资本 */
  registeredCapital: string;
  /** 注册日期 */
  registrationDate: string;
  /** 格式化营业期限起始日期 */
  validFromDate: string;
  /** 营业期限 */
  validPeriod: string;
  /** 格式化营业期限终止日期 */
  validToDate: string;
};

export type AnonOcrIdentificationParams = {
  url: string;
  face: boolean;
};

export type AnonOcrIdentificationDTO = {
  /** 地址 */
  address: string;
  /** 生日 */
  birth: string;
  /** 有效期-zhi */
  end_date: string;
  /** 机关 */
  issue: string;
  /** 姓名 */
  name: string;
  /** 身份证号 */
  num: string;
  /** 性别 */
  sex: string;
  /** 有效期-起 */
  start_date: string;
  /** 是否成功 */
  success: string;
};

export type AnonVerificationQueryParams = {
  userId: string;
  memberVerificationId: string;
};

export type AnonVerificationSubmitParams =
  PayMemberCenterVerificationSubmitParams & {
    userId: string;
    memberVerificationId: string;
  };
