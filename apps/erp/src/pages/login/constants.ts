import type { TabsProps } from '@slt/base-ui';

export enum LoginType {
  /** 账号密码 */
  AccountPwd = 1,
  /** 微信扫码 */
  WechatQrCode = 2,
  /** 验证码登录 */
  VerifyCode = 3,
}

export enum LoginPageOperate {
  /** 登录 */
  Login = 'login',
  /** 找回密码 */
  FindPwd = 'findPwd',
}

export const loginTabItems: TabsProps['items'] = [
  {
    key: LoginType.AccountPwd + '',
    label: '密码登录',
  },
  {
    key: LoginType.VerifyCode + '',
    label: '验证码登录',
  },
];
