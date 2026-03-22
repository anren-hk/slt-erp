import type { YTRequest } from '@slt/net';
import type { BatchOperationResultVO } from '../../common.types';
import type { CategoryQueryTreeDTO, OfficialGoodsType } from './category.type';

/** 类目列表 */
export const bossGoodsCategoryPageQueryUrl = '/boss/goods/category/page/query';

/**
 * 获取商品官方分类树
 */
export const bossGoodsCategoryQueryTree = (data: {
  goodsTypeId: OfficialGoodsType;
  parentId?: string;
  categoryName?: string;
  /** 是否只查询启用的类目 */
  onlyEnable?: boolean;
  /** 租户类型 1 - 官方 2 - 租户 */
  tenantType?: number;
  /**
   * 是下拉框树查询
   * 这里分为左侧树和下拉框树。左侧树需要返回《全部》类目
   */
  searchInputTree?: boolean;
  defaultCategory?: boolean;
}): YTRequest<CategoryQueryTreeDTO[]> => {
  return {
    url: '/boss/goods/category/query/tree',
    data,
  };
};

export const bossGoodsCategoryBatchEnable = (data: {
  ids: string;
}): YTRequest<BatchOperationResultVO> => {
  return { url: '/boss/goods/category/batch/enable', data };
};

export const bossGoodsCategoryBatchQuery = (data: {
  id: number;
}): YTRequest<{
  id: number;
  categoryName: string;
  parentId?: string;
}> => {
  return { url: '/boss/goods/category/query', data };
};

export const bossGoodsCategoryCreate = (data: {
  goodsTypeId: string;
  parentId?: string;
  categoryName?: string;
  sort?: number;
}): YTRequest<boolean> => {
  return {
    url: '/boss/goods/category/create',
    data,
  };
};

export const bossGoodsCategoryUpdate = (data: {
  id: number;
  categoryName?: string;
  sort?: number;
  parentId?: string;
  sortedIds?: number[];
}): YTRequest<boolean> => {
  return {
    url: '/boss/goods/category/update',
    data,
  };
};
