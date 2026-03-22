import type { YTRequest } from '@slt/net';
import type { CommonRecord } from '@slt/base-utils';

export const financeAnonFindFinanceBill = (data?: {
  id: string;
}): YTRequest<CommonRecord> => {
  return {
    url: '/stock/anon/find/finance/bill',
    data,
  };
};
