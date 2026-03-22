export type AnonUserFindPwdParams = {
  /** 手机号 */
  mobile: string;
  /** 验证码 */
  smsCode: string;
};

export type AnonUserEditPwdParams = AnonUserFindPwdParams & {
  /** 确认新密码 */
  encryptCheckPassword: string;
  /** 新密码 */
  encryptPassword: string;
};
