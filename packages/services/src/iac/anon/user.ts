import { net } from '@slt/net';
import type {
  AnonUserEditPwdParams,
  AnonUserFindPwdParams,
} from './user.interface';

/** 登录页-忘记密码-校验手机号 */
export const anonUserFindPwd = (data: AnonUserFindPwdParams) =>
  net.fetch<boolean>({
    url: '/iac/anon/user/find/pwd',
    data,
  });

/** 登录页-忘记密码-修改密码 */
export const anonUserEditPwd = (data: AnonUserEditPwdParams) =>
  net.fetch<boolean>({
    url: '/iac/anon/user/edit/pwd',
    data,
  });
