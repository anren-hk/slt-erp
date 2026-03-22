import { net } from '@slt/net';
import type {
  AnonLoginParams,
  AnonLoginUnfrozenParams,
} from './login.interface';

/** 登录 */
export const anonLogin = (data: AnonLoginParams) =>
  net.fetch<boolean>({
    url: '/iac/anon/login',
    data,
  });

/** 登录-解冻密码 */
export const anonLoginUnfrozen = (data: AnonLoginUnfrozenParams) =>
  net.fetch<boolean>({
    url: '/iac/anon/login/unfrozen',
    data,
  });
