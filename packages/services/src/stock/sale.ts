import type { YTRequest } from '@slt/net';

export const stockSaleBillCancel = (data: {
  id: string;
}): YTRequest<boolean> => {
  return {
    url: '/stock/sale/bill/cancel',
    data,
  };
};
