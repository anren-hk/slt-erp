export type ValidatePasswordModalProps = {
  /** 支付金额 */
  payAmount?: string;
  /** 弹窗title
   * @default '支付验证'
   */
  title?: string;
  /** 支付密码校验成功的回调 */
  onValidateSuccess?: (pwd: string) => void;
  /** 忘记支付密码 */
  onForgetPassword: () => void;
};

export type ValidatePasswordModalRef = {
  showModal: () => void;
  onCancel: () => void;
};
