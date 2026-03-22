import type { UserType } from '@slt/utils';

export type RegisterCommonDTO = {
  /** 公司名 */
  contacts: string;
  /** 账号名 */
  loginName: string;
  /** 手机号 */
  mobile: string;
  /** 验证码 */
  smsCode: string;
  /** 联系人 */
  tenantName: string;
  /** 所属身份 */
  tenantType: UserType;
};

export type RegisterFormValues = RegisterCommonDTO & {
  /** 密码 */
  pwd: string;
  /** 确认密码 */
  confirmPassword?: string;
  /** 勾选协议 */
  agreement?: boolean;
};

export type RegisterParams = RegisterCommonDTO & {
  /** 加密密码 */
  encryptPassword: string;
};
