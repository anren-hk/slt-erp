import { net } from '@slt/net';
import type { AnonRegisterParams } from './register.interface';

/** 注册 */
export const anonRegister = (data: AnonRegisterParams) =>
  net.fetch<boolean>({
    url: '/iac/anon/register',
    data,
  });
