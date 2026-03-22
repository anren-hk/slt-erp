export type SetPayPasswordModalProps = {
  /** 设置支付密码后的回调 */
  onCallback?: () => void;
};

/** 设置支付密码表单 */
export type SetPayPasswordFormValues = {
  /** 支付密码 */
  payPwd: string;
  /** 确认支付密码 */
  checkPwd: string;
};
