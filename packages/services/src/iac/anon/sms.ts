import { net } from '@slt/net';
import type { SmsCodeSceneType } from '@slt/utils';

/** 发送验证码 */
export const anonSmsSendValidCode = (data: {
  mobile: string;
  sceneCode: SmsCodeSceneType;
}) =>
  net.fetch<boolean>({
    url: '/iac/anon/sms/send/valid/code',
    data,
  });

/** 发送验证码-数据导出校验验证码 */
export const anonSmsSendValidCodeV2 = (data: {
  mobile: string;
  sceneCode: SmsCodeSceneType;
}) =>
  net.fetch<boolean>({
    url: '  /iac/sms/send/valid/code',
    data,
  });
