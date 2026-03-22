import type { YTRequest } from '@slt/net';

/** 根据用户名模糊查询 */
export const iacErpChangeType = (data: {
  tenantType: number;
}): YTRequest<boolean> => {
  return {
    url: '/iac/erp/change/type',
    data,
  };
};
