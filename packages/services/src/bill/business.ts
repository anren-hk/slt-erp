import type { YTRequest } from '@slt/net';
import type { CommonRecord } from '@slt/base-utils';

/** 获取业务类型下拉 */
export const billBusinessTypes = (): YTRequest<CommonRecord[]> => {
  return {
    url: '/stock/business/types',
  };
};
