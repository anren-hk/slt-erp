import type { YTRequest } from '@slt/net';
import type {
  IacWechatBindCallbackParams,
  IacWechatBindEmployeeCallbackParams,
  IacWechatBindEmployeeParams,
} from './wechat.interface';

/** 个人中心：解绑微信 */
export const iacWechatUnbind = (): YTRequest<boolean> => {
  return {
    url: '/iac/wechat/unbind',
    data: {},
  };
};

/** 个人中心：获取微信绑定二维码链接 */
export const iacWechatBind = (data: {
  urlRoute: string;
}): YTRequest<string> => {
  return {
    url: '/iac/wechat/bind',
    data,
  };
};

/** 个人中心：微信绑定扫码回调 */
export const iacWechatBindCallback = (
  data: IacWechatBindCallbackParams,
): YTRequest<boolean> => {
  return {
    url: `/iac/wechat/bind/callback`,
    data,
  };
};

// ==========================================================

/** 职员信息：获取微信绑定二维码链接 */
export const iacWechatBindEmployee = (
  data: IacWechatBindEmployeeParams,
): YTRequest<string> => {
  return {
    url: '/iac/wechat/bind/employee',
    data,
  };
};

/** 职员信息：微信绑定扫码回调 */
export const iacWechatBindEmployeeCallback = (
  data: IacWechatBindEmployeeCallbackParams,
): YTRequest<string> => {
  return {
    url: '/iac/wechat/bind/employee/callback',
    data,
  };
};

/** 职员信息：解绑微信 */
export const iacWechatUnbindEmployee = (data: {
  employeeId: string | number;
}): YTRequest<string> => {
  return {
    url: '/iac/wechat/unbind/employee',
    data,
  };
};
