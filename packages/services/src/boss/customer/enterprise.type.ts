import type { PickRequired } from '@slt/base-utils';

/** --------------------erp企业信息---------------------- */

/** 企业认证信息查询，响应结果 */
export type ResponseCustomerAuthenticationInfoData = {
  /**
   * 企业认证id
   */
  companyAuthenticationId: string;
  /**
   * 企业认证状态
   * 0 未认证;
   * 1 待审核;
   * 2 审核不通过;
   * 3 已认证
   */
  companyAuthenticationStatus: number;
  /**
   * 平台供货id
   */
  platformSupplierId: string;
  /**
   * 平台供货状态
   * 0 未认证;
   * 1 待审核;
   * 2 审核不通过;
   * 3 已认证
   */
  platformSupplierStatus: number;
};
/** 认证，信息回显请求数据响应 */
export type ResponseCustomerAuthenticationApplyQueryData = {
  /**
   * 认证状态
   */
  authenticationStatus?: number;
  /**
   * 认证类型
   */
  authenticationType?: number;
  /**
   * 图书许可证
   */
  bookLicense?: string[];
  /**
   * 营业执照
   */
  businessLicense?: string[];
  /**
   * 企业名称
   */
  companyName?: string;
  /**
   * 身份证有效截止日期
   */
  gmtIdCardValidEnd?: string;
  /**
   * 身份证有效起始日期
   */
  gmtIdCardValidStart?: string;
  /**
   * 是否长期有效
   */
  permanent?: boolean;
  /**
   * ID
   */
  id?: number;
  /**
   * 身份证人像面
   */
  idCardFace?: string;
  /**
   * 身份证国徽面
   */
  idCardNationalEmblem?: string;
  /**
   * 法人身份证号
   */
  legalPersonId?: string;
  /**
   * 法人名称
   */
  legalPersonName?: string;
  /**
   * 拒绝原因
   */
  rejectReason?: string;
  /**
   * 统一社会信用代码
   */
  unifiedSocialCreditNo?: string;
};
/** 认证，数据更新请求参数 */
export type RequestCustomerAuthenticationApplySubmitParams = {
  /**
   * 认证状态
   * 0 未认证；1 待审核；2 审核不通过；3 已认证
   */
  authenticationStatus: number;
  /**
   * 认证类型
   * 1 企业实名;2 平台供货
   */
  authenticationType: number;
  /**
   * 图书许可证
   */
  bookLicense?: string;
  /**
   * 营业执照
   */
  businessLicense: string;
  /**
   * 企业名称
   */
  companyName: string;
  /**
   * 身份证有效截止日期
   */
  gmtIdCardValidEnd?: string;
  /**
   * 身份证有效起始日期
   */
  gmtIdCardValidStart?: string;
  /**
   * 是否长期有效
   */
  permanent?: boolean;
  /**
   * ID
   */
  id: number;
  /**
   * 身份证人像面
   */
  idCardFace?: string;
  /**
   * 身份证国徽面
   */
  idCardNationalEmblem?: string;
  /**
   * 法人身份证号
   */
  legalPersonId: string;
  /**
   * 法人名称
   */
  legalPersonName: string;
  /**
   * 认证编辑时传租户id
   */
  tenantId?: number;
  /**
   * 统一社会信用代码
   */
  unifiedSocialCreditNo: string;
};

/** --------------------客户运营-客户认证---------------------- */
/** 认证审核分页查询，请求参数 */
export type RequestCustomerAuthenticationAuditPage = {
  /**
   * 认证状态
   * 1、待处理（待审核和审核失败的数据都进入待处理列表）
   * 2、审核通过
   */
  authenticationStatusList?: number[];
  /**
   * 认证类型
   */
  authenticationTypeList?: number[];
  /**
   * 商务经理
   */
  businessManagerUserIds?: number[];
  /**
   * 商务专员
   */
  businessSpecialistUserIds?: number[];
  /**
   * 公司名称
   */
  companyName?: string;
  /**
   * 联系人
   */
  contacts?: string;
  /**
   * id
   */
  id?: number;
  /**
   * 账号名
   */
  loginName?: string;
  /**
   * 手机号
   */
  mobile?: string;
  page?: number;
  pageSize?: number;
  /**
   * 技术支持
   */
  technicalSupportUserIds?: number[];
};
/** 认证审核分页查询，响应结果 */
export type ResponseCustomerAuthenticationAuditPage = {
  list: ResponseCustomerAuthenticationAuditQuery[];
  /**
   * 认证状态
   */
  authenticationStatus?: number;
  /**
   * 认证类型
   */
  authenticationType: number;
  /**
   * 商务经理id
   */
  businessManagerUserId?: number;
  /**
   * 商务经理名称
   */
  businessManagerUserName?: string;
  /**
   * 商务专员id
   */
  businessSpecialistUserId?: number;
  /**
   * 商务专员名称
   */
  businessSpecialistUserName?: string;
  /**
   * 公司名称
   */
  tenantName?: string;
  /**
   * 联系人
   */
  contacts?: string;
  /**
   * id
   */
  id: string;
  /**
   * 账号名
   */
  loginName?: string;
  /**
   * 手机号
   */
  mobile?: string;
  /**
   * 产品运营id
   */
  productOperationsUserId?: number;
  /**
   * 产品运营名称
   */
  productOperationsUserName?: string;
  /**
   * 默认身份
   */
  registerType?: number;
  /**
   * 技术支持id
   */
  technicalSupportUserId?: number;
  /**
   * 技术支持名称
   */
  technicalSupportUserName?: string;
  /**
   * 租户id
   */
  tenantId: number;
};

/** 认证编辑回显（根据认证id查询认证审核信息），响应结果 */
export type ResponseCustomerAuthenticationAuditQuery = {
  /**
   * 认证状态
   */
  authenticationStatus?: number;
  /**
   * 认证类型
   */
  authenticationType?: number;
  /**
   * 图书许可证
   */
  bookLicense?: string;
  /**
   * 营业执照
   */
  businessLicense?: string;
  /**
   * 企业名称
   */
  companyName?: string;
  /**
   * 身份证有效截止日期
   */
  gmtIdCardValidEnd?: string;
  /**
   * 身份证有效起始日期
   */
  gmtIdCardValidStart?: string;
  /**
   * 是否长期有效
   */
  permanent?: boolean;
  /**
   * ID
   */
  id?: number;
  /**
   * 身份证人像面
   */
  idCardFace?: string;
  /**
   * 身份证国徽面
   */
  idCardNationalEmblem?: string;
  /**
   * 法人身份证号
   */
  legalPersonId?: string;
  /**
   * 法人名称
   */
  legalPersonName?: string;
  /**
   * 拒绝原因
   */
  rejectReason?: string;
  /**
   * 统一社会信用代码
   */
  unifiedSocialCreditNo?: string;
};

/** 认证编辑， 请求参数 */
export type RequestCustomerAuthenticationAuditUpdate = {
  /**
   * 认证状态
   * 0 未认证；1 待审核；2 审核不通过；3 已认证
   */
  authenticationStatus: number;
  /**
   * 认证类型
   * 1 企业实名;2 平台供货
   */
  authenticationType: number;
  /**
   * 图书许可证
   */
  bookLicense?: string;
  /**
   * 营业执照
   */
  businessLicense: string;
  /**
   * 企业名称
   */
  companyName: string;
  /**
   * 身份证有效截止日期
   */
  gmtIdCardValidEnd?: string;
  /**
   * 身份证有效起始日期
   */
  gmtIdCardValidStart?: string;
  /**
   * 是否长期有效
   */
  permanent?: boolean;
  /**
   * ID
   */
  id: number;
  /**
   * 身份证人像面
   */
  idCardFace?: string;
  /**
   * 身份证国徽面
   */
  idCardNationalEmblem?: string;
  /**
   * 法人身份证号
   */
  legalPersonId: string;
  /**
   * 法人名称
   */
  legalPersonName: string;
  /**
   * 认证编辑时传租户id
   */
  tenantId?: number;
  /**
   * 统一社会信用代码
   */
  unifiedSocialCreditNo: string;
};

/** 认证审核，请求参数 */
export type RequestCustomerAuthenticationAuditConfirm = {
  /**
   * 认证状态
   */
  authenticationStatus: number;
  /**
   * 认证类型
   */
  authenticationType: number;
  /**
   * 主键
   */
  id: string;
  /**
   * 拒绝原因
   */
  rejectReason?: string;
  /**
   * 租户id
   */
  tenantId: number;
};

/** 认证详情，请求参数 */
export type RequestCustomerAuthenticationDetailQuery = {
  /** 认证类型 */
  authenticationType: number;
  /** 租户id */
  tenantId: string;
};
/** 认证详情，响应结果 */
export type ResponseCustomerAuthenticationDetailQuery = {
  /**
   * 认证状态
   */
  authenticationStatus: number;
  /**
   * 认证类型
   */
  authenticationType: number;
  /**
   * 图书许可证
   */
  bookLicense?: string;
  /**
   * 营业执照
   */
  businessLicense?: string;
  /**
   * 商务经理id
   */
  businessManagerUserId?: number;
  /**
   * 商务经理名称
   */
  businessManagerUserName?: string;
  /**
   * 企业名称
   */
  companyName?: string;
  /**
   * 公司名称
   */
  tenantName?: string;
  /**
   * 联系人
   */
  contacts?: string;
  /**
   * 身份证有效期
   */
  idCardValidity?: {
    /** 身份证有效期起始时间 */
    startTime?: string;
    /** 身份证有效期结束时间 */
    endTime?: string;
    /** 是否长期有效 */
    noExpiration?: boolean;
  };
  /**
   * ID
   */
  id?: number;
  /**
   * 身份证人像面
   */
  idCardFace?: string;
  /**
   * 身份证国徽面
   */
  idCardNationalEmblem?: string;
  /**
   * 法人身份证号
   */
  legalPersonId?: string;
  /**
   * 法人名称
   */
  legalPersonName?: string;
  /**
   * 身份证是否长期有效
   */
  permanent?: boolean;
  /**
   * 统一社会信用代码
   */
  unifiedSocialCreditNo?: string;
};
