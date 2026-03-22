export type ModifyPayPasswordModalProps = {
  /** 手机号 */
  mobile?: string;
  /** 处理没有设置密码时的操作*/
  onVerificationBeforeOperate?: (params?: {
    realName?: boolean;
    password?: boolean;
  }) => boolean;
};

export type IdentityVerifyFormValues = {
  /** 验证码 */
  validCode: string;
  /** 旧密码 */
  oldPwd: string;
};

export type ModifyPasswordFormValues = {
  /** 新密码 */
  newPwd: string;
  /** 确认密码 */
  checkPwd: string;
};
