import type { YTRequest } from '@slt/net';
import type { DistributorMerchantGetShopCustomerDTO } from './distributor.interface';

/** 审核客户 */
export const basicDistributorMerchantReview = (data: {
  id: string;
  enable: boolean;
  rejectReason?: string;
}): YTRequest<boolean> => {
  return {
    url: `/basic/distributor/merchant/review`,
    data,
  };
};
