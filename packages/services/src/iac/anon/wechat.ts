import type { YTRequest } from '@slt/net';
import type { IacWechatBindCallbackParams } from '../wechat.interface';

/** 获取微信登录链接 */
export const iacAnonWechatQrCode = (data: {
  urlRoute: string;
}): YTRequest<string> => {
  return {
    url: '/iac/anon/wechat/qrcode',
    data,
  };
};

/** 微信扫码登录 */
export const iacAnonWechatLogin = (
  data: IacWechatBindCallbackParams,
): YTRequest<string> => {
  return {
    url: '/iac/anon/wechat/login',
    data,
  };
};
