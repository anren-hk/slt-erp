import type { UploadFile } from '@slt/base-ui';
import type { NetQueryDataType } from '@slt/net-query';
import type { ResponseCustomerAuthenticationInfoData } from '@slt/services';
import type { Dayjs } from 'dayjs';

/** 企业基础信息默认值所需表单格式 */
export type EnterpriseInfoFormValuesType = {
  /** 企业名称 */
  tenantName: string;
  /** 联系人 */
  contacts?: string;
  /** 注册时间 */
  gmtCreate: Dayjs;
  /** 企业logo */
  tenantLogo?: UploadFile[];
};
/** 企业基础信息更新所需表单格式 */
export type EnterpriseInfoFormValuesTypeDefault = Omit<
  EnterpriseInfoFormValuesType,
  'tenantLogo'
> & {
  /** 企业logo */
  tenantLogo?: string;
};

export enum AuthStatusTypeEnum {
  '未认证' = 0,
  '待审核' = 1,
  '审核不通过' = 2,
  '已认证' = 3,
}

export type TabSearchParams = {
  /**
   * 认证类型ID，查看需要
   * 分为：企业认证id、平台供货认证id
   */
  authId: string;
  /** 认证状态 */
  authStatus: number;
  /** 租户（企业）id */
  tenantId: string;
  /** 企业信息是否已认证 */
  hasEnterpriseAuth: boolean;
};
