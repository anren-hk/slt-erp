import type { YTRequest } from '@slt/net';
import type {
  DdRolloutInvokeListSpuDTO,
  DdRolloutInvokeProductCatRecommendDTO,
  DdRolloutInvokeProductUpdateRuleDTO,
} from './dd.interface';
export const ddRolloutInvokeListSpu = (params: {
  isbn: string;
}): YTRequest<DdRolloutInvokeListSpuDTO> => {
  return {
    url: '/basic/dd/rollout/invoke/list/spu',
    data: {
      ...params,
      categoryId: '',
    },
  };
};

export const ddRolloutInvokeProductUpdateRule = (params: {
  categoryId: string;
}): YTRequest<DdRolloutInvokeProductUpdateRuleDTO> => {
  return {
    url: '/basic/dd/rollout/invoke/product/update/rule',
    data: {
      ...params,
    },
  };
};

/**
 * 类目预测
 */
export const ddRolloutInvokeProductCatRecommend = (params: {
  name: string;
}): YTRequest<{ categoryDetails: DdRolloutInvokeProductCatRecommendDTO[] }> => {
  return {
    url: '/basic/dd/rollout/invoke/product/cat/recommend',
    data: {
      ...params,
    },
  };
};
