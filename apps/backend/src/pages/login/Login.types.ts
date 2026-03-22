export type LoginFormValues = {
  /** 密码 */
  pwd: string;
  /** 手机号 */
  mobile: string;
};

export type LoginParams = {
  /** 密码 */
  encryptPassword: string;
  /** 手机号 */
  mobile: string;
  /** 记住密码 */
  rememberMe: string;
};
