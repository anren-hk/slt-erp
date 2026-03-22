export type AnonLoginParams = {
  /** 登录方式 */
  loginMethod?: number;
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

export type LoginStorageDTO = AnonLoginParams & {
  _t: number;
};

export type AnonLoginUnfrozenParams = {
  mobile: string;
  smsCode: string;
  loginName: string;
};
