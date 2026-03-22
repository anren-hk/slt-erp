import type { YTRequest } from '@slt/net';
import type { PayChannelMemberDTO, PayChannelShopDTO } from './channel.type';

/** 金融-账户中心-查询实名认证结果 */
export const fundPayChannelMember = (): YTRequest<PayChannelMemberDTO[]> => {
  return {
    url: '/fund/pay/channel/member',
    data: {},
  };
};

/** 金融-账户中心-店铺 */
export const fundPayChannelShop = (): YTRequest<PayChannelShopDTO[]> => {
  return {
    url: '/fund/finance/easy/invest/list/shop',
    data: {},
  };
};
