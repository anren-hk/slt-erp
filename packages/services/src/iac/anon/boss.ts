import { net } from '@slt/net';

/** 登录 */
export const anonBossLogin = (data: {
  mobile: string;
  rememberMe: string;
  encryptPassword: string;
}) =>
  net.fetch<boolean>({
    url: '/iac/anon/boss/login',
    data,
  });
