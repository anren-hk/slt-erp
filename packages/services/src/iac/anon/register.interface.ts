import type { UserType } from '@slt/utils';
import type { CommonRecord } from '@slt/base-utils';

export type AnonRegisterParams = {
  /** 联系人 */
  contacts: string;
  /** 账号名 */
  loginName: string;
  /** 手机号 */
  mobile: string;
  /** 验证码 */
  smsCode: string;
  /** 公司名 */
  tenantName: string;
  /** 所属身份 */
  tenantType: UserType;
  /** 加密密码 */
  encryptPassword: string;
  /** 邀请注册用户id */
  inviteUserId?: any;
  /** 邀请注册租户id */
  inviteTenantId?: string;
  /** 推广链接详情id */
  channelDetailId?: string;
};
