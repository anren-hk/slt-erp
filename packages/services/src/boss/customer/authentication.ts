import type { YTRequest } from '@slt/net';

/** 企业认证信息查询 */
export const bossCustomerAuthenticationInfoQuery = (
  hideErrorTips = false,
): YTRequest<{
  companyAuthenticationId: string;
  companyAuthenticationStatus: number;
  platformSupplierId: string;
  platformSupplierStatus: number;
}> => {
  return {
    url: '/boss/customer/authentication/info',
    hideErrorTips,
  };
};
