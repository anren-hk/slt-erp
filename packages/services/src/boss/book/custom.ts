import type { YTRequest } from '@slt/net';
import type { FormItemKey } from '@slt/utils';

export const bossBookCustomCheck = (data: {
  defaultPropertyCode: FormItemKey;
  value: any;
}): YTRequest<boolean> => {
  return {
    url: '/boss/book/custom/check',
    data,
  };
};
