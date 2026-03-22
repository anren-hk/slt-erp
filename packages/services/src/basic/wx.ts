import type { YTRequest } from '@slt/net';

/**
 * 微信小店售后地址列表
 */
export const wxRolloutInvokeMerchantAddressList = (data: {
  shopId: string;
}): YTRequest<any> => {
  return {
    url: '/basic/wx/rollout/invoke/merchant/address/list',
    data: {
      ...data,
      page: 1,
      pageSize: 100,
    },
  };
};
