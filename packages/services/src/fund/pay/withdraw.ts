import type { YTRequest } from '@slt/net';
import type {
  FundPayWithdrawApplyInfoDTO,
  FundPayWithdrawApplyDTO,
  FundPayWithdrawApplyParams,
  FundPayWithdrawFeeDTO,
  FundPayWithdrawFeeParams,
  FundPayWithdrawRuleDTO,
} from './withdraw.type';

/** 金融-账户中心-查询可用余额及银行卡 */
export const fundPayWithdrawApplyInfo =
  (): YTRequest<FundPayWithdrawApplyInfoDTO> => {
    return {
      url: '/fund/pay/withdraw/apply/info',
      data: {},
    };
  };

/** 金融-账户中心-查询收费规则 */
export const fundPayWithdrawRule = (): YTRequest<FundPayWithdrawRuleDTO> => {
  return {
    url: '/fund/pay/withdraw/rule',
    data: {},
  };
};

/** 金融-账户中心-计算服务费 */
export const fundPayWithdrawFee = (
  data?: FundPayWithdrawFeeParams,
): YTRequest<FundPayWithdrawFeeDTO> => {
  return {
    url: '/fund/pay/withdraw/fee',
    data,
  };
};

/** 金融-账户中心-申请提现 */
export const fundPayWithdrawApply = (
  data?: FundPayWithdrawApplyParams,
): YTRequest<FundPayWithdrawApplyDTO> => {
  return {
    url: '/fund/pay/withdraw/apply',
    data,
  };
};
