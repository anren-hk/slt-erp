import type { YTRequest } from '@slt/net';
import type {
  MemberDistributionAccountDTO,
  MemberDistributionPayJourPageDTO,
  MemberEditPayPasswordParams,
  MemberFindPayPasswordCheckParams,
  MemberFindPayPasswordParams,
} from './member.type';
import type { FundPayWithdrawApplyInfoDTO } from './pay/withdraw.type';

/** 金融-账户中心-修改支付密码前验证 */
export const fundMemberEditPayPasswordCheck = (data: {
  /** 旧密码 */
  oldPassword: string;
  /** 验证码 */
  validCode: string;
}): YTRequest<boolean> => {
  return {
    url: '/fund/member/edit/pay/password/check',
    data,
  };
};

/** 金融-账户中心-修改支付密码 */
export const fundMemberEditPayPassword = (
  data: MemberEditPayPasswordParams,
): YTRequest<boolean> => {
  return {
    url: '/fund/member/edit/pay/password',
    data,
  };
};

/** 金融-账户中心-找回支付密码前验证 */
export const fundMemberFindPayPasswordCheck = (
  data: MemberFindPayPasswordCheckParams,
): YTRequest<boolean> => {
  return {
    url: '/fund/member/find/pay/password/check',
    data,
  };
};

/** 金融-账户中心-找回支付密码 */
export const fundMemberFindPayPassword = (
  data: MemberFindPayPasswordParams,
): YTRequest<boolean> => {
  return {
    url: '/fund/member/find/pay/password',
    data,
  };
};

/** 金融-账户中心-设置支付密码 */
export const fundMemberAddPayPassword = (data: {
  /** 确认支付密码 */
  checkPayPassword: string;
  /** 支付密码 */
  payPassword: string;
}): YTRequest<boolean> => {
  return {
    url: '/fund/member/add/pay/password',
    data,
  };
};

/** 金融-账户中心-验证支付密码 */
export const fundMemberCheckPayPassword = (data: {
  /** 支付密码 */
  payPassword: string;
}): YTRequest<boolean> => {
  return {
    url: '/fund/member/check/pay/password',
    data,
  };
};

/** 金融-账户中心-分销资金管理-账户查询 */
export const fundMemberDistributionQueryAccount = (): YTRequest<
  MemberDistributionAccountDTO[]
> => {
  return {
    url: '/fund/member/distribution/query/account',
    data: {},
  };
};

/** 金融-账户中心-分销资金管理-设置划拨比例 */
export const fundMemberDistributionSetRatio = (data: {
  distributionRatio: number;
}): YTRequest<boolean> => {
  return {
    url: '/fund/member/distribution/set/ratio',
    data,
  };
};

/** 金融-账户中心-分销资金管理-支付记录列表 */
export const fundMemberDistributionPayJourPage = (data?: {
  payChannelAccountId: string;
}): YTRequest<MemberDistributionPayJourPageDTO> => {
  return {
    url: '/fund/member/distribution/pay/jour/page',
    data,
  };
};

/** 金融-账户中心-分销资金管理-分销资金提现可用余额及银行卡 */

export const fundMemberDistributionQueryApplyWithdrawInfo = (data: {
  bindAcctName: string;
}): YTRequest<FundPayWithdrawApplyInfoDTO> => {
  return {
    url: `/fund/member/distribution/query/apply/withdraw/info`,
    data,
  };
};
