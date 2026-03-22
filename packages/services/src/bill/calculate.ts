import type { YTRequest } from '@slt/net';

/** 获取到期时间 */
export const basicBillCalculateExpireTime = (data: {
  billDateTime: string;
  customerId: string | number;
}): YTRequest<{ expireTime: string }> => {
  return {
    url: '/basic/bill/calculate/expire/time',
    data,
  };
};
