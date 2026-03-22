import type { YTRequest } from '@slt/net';
import type { RolloutInvokeCategoryMatchDTO } from './xhs.interface';

/**
 * 类目预测
 */
export const xhsRolloutInvokeCategoryMatch = (data: {
  name: string;
}): YTRequest<{ recommendCategories: RolloutInvokeCategoryMatchDTO[] }> => {
  return {
    url: '/basic/xhs/rollout/invoke/category/match',
    data: {
      ...data,
      imageUrls: [],
    },
  };
};

/**
 * 获取规格名下拉项根据类目
 */
export const xhsRolloutInvokeGetVariations = (data: {
  platformCategoryId: string;
}): YTRequest<{ variations: { id: string; name: string }[] }> => {
  return {
    url: '/basic/xhs/rollout/invoke/get/variations',
    data,
  };
};

/**
 * 获取店铺物流模板
 */
export const xhsPlatformRolloutLogisticsTemplates = (data: {
  shopId: string;
}): YTRequest<
  Array<{ platformFareTemplateId: string; platformFareTemplateName: string }>
> => {
  return {
    url: '/basic/xhs/rollout/invoke/get/logistics/plans',
    data,
  };
};
