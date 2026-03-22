import type { YTRequest } from '@slt/net';
import type {
  PayMemberCenterInfoDTO,
  PayMemberCenterRechargeDTO,
  PayMemberCenterVerificationDTO,
  PayMemberCenterVerificationSubmitParams,
} from './member.type';

/** 金融-账户中心 */
export const fundPayMemberCenterInfo =
  (): YTRequest<PayMemberCenterInfoDTO> => {
    return {
      url: '/fund/pay/member/center/info',
      data: {},
    };
  };

/** 金融-账户中心-充值信息 */
export const fundPayMemberCenterRecharge =
  (): YTRequest<PayMemberCenterRechargeDTO> => {
    return {
      url: '/fund/pay/member/center/recharge',
      data: {},
    };
  };

/** 金融-账户中心-提交实名认证 */
export const fundPayMemberCenterVerificationSubmit = (
  data: PayMemberCenterVerificationSubmitParams,
): YTRequest<boolean> => {
  return {
    url: '/fund/pay/member/center/verification/submit',
    data,
  };
};

/** 金融-账户中心-查询实名认证结果 */
export const fundPayMemberCenterVerificationQuery =
  (): YTRequest<PayMemberCenterVerificationDTO> => {
    return {
      url: '/fund/pay/member/center/verification/query',
      data: {},
    };
  };

/** 金融-账户中心-查询实名认证结果 */
export const fundPayMemberCenterChannelAgreement = (): YTRequest<boolean> => {
  return {
    url: '/fund/pay/member/center/channel/agreement',
    data: {},
  };
};
