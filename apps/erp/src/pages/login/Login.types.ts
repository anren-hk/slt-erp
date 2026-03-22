import type { LoginType } from './constants';

export type LoginParams = {
  /** 登录方式 */
  loginMethod?: LoginType;
  /** 加密密码 */
  encryptPassword?: string;
  /** 账号 */
  loginName?: string;
  /** 手机号 */
  mobile?: string;
  /** 验证码 */
  smsCode?: string;
  /** 自动登录 */
  rememberMe?: string;
};
