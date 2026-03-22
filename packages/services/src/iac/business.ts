import type { YTRequest } from '@slt/net';

export const businessDataCheckUsed = (data: {
  dataId: string | number;
  dataType: number;
}): YTRequest<boolean> => {
  return {
    url: '/iac/business/data/check/used',
    data,
  };
};
