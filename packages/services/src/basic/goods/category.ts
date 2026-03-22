import type { YTRequest } from '@slt/net';
import type { BatchOperationResultVO } from '../../common.types';

export const basicGoodsCategoryDelete = (data: {
  id: string;
}): YTRequest<boolean> => {
  return {
    url: '/basic/goods/category/delete',
    data,
  };
};

export const basicGoodsCategoryBatchDelete = (data: {
  ids: string;
}): YTRequest<BatchOperationResultVO> => {
  return { url: '/basic/goods/category/batch/delete', data };
};

export const basicGoodsCategoryBatchDisable = (data: {
  ids: string;
}): YTRequest<BatchOperationResultVO> => {
  return { url: '/basic/goods/category/batch/disable', data };
};
