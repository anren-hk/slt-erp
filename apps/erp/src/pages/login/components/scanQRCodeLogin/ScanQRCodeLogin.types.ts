export type ScanQRCodeLoginProps = {
  /** 返回密码/验证码登录 */
  onBackLogin: () => void;
  /** 登录成功 */
  onLoginSuccess?: () => void;
};
