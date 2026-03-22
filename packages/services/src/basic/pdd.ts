import type { YTRequest } from '@slt/net';

/**
 * 获取商品规格名列表
 */
export const pddRolloutInvokeGoodsSpec = (data: {
  platformCategoryId: string;
}): YTRequest<{
  goodsSpecList: { parentSpecId: string; parentSpecName: string }[];
}> => {
  return {
    url: '/basic/pdd/rollout/invoke/goods/spec',
    data,
  };
};

/**
 * 类目预测
 */
export const pddRolloutInvokeOuterMapMappingGet = (data: {
  outerCatId: string;
  outerCatName: string;
  outerGoodsName: string;
}): YTRequest<
  {
    categoryId: string;
    categoryName: string;
  }[]
> => {
  return {
    url: '/basic/pdd/rollout/invoke/outer/map/mapping/get',
    data,
  };
};
