import type { LoginPageOperate, LoginType } from '../../constants';

export type LoginFormProps = {
  loginType: LoginType;
  setLoginType: (value: LoginType) => void;
  setCurrentOperate: (value: LoginPageOperate) => void;
  onLoginSuccess: () => void;
};

export type LoginFormValues = {
  /** 账号 */
  loginName?: string;
  /** 密码 */
  pwd?: string;
  /** 手机号 */
  mobile?: string;
  /** 验证码 */
  smsCode?: string;
};
