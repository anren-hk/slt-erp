import { net } from '@slt/net';

/** 退出登录 */
export const logout = () =>
  net.fetch<boolean>({
    url: '/iac/logout',
    data: {},
  });
