import { type YTRequest } from '@slt/net';

/** boss后台-客户管理-查询是否开启金融服务 */
export const iacBossCustomOpenFinanceQueryIacAnonBossLogin = (data: {
  id: string;
}): YTRequest<{
  /** 是否开启金融 */
  openFinance?: boolean;
  /** 是否开启易投流 */
  openEasyInvest?: boolean;
}> => {
  return {
    url: '/iac/boss/custom/open/finance/query',
    data,
  };
};

/** boss后台-客户管理-批量设置金融服务 */
export const iacBossCustomBatchSetFinance = (data: {
  tenantIdList: string[];
  openFinance: boolean;
  openEasyInvest?: boolean;
}): YTRequest<boolean> => {
  return {
    url: '/iac/boss/custom/batch/set/finance',
    data,
  };
};
