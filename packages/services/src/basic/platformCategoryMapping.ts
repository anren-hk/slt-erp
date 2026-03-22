import type { YTRequest } from '@slt/net';

// 映射修改
export const basicPlatformCategoryMappingUpdate = (data: {
  id: string;
}): YTRequest<string[]> => {
  return {
    url: '/basic/platform/category/mapping/update',
    data,
  };
};

// 映射新增
export const basicPlatformCategoryMappingAdd = (data: {
  platformType?: string | number;
  innerCategoryId?: string | number;
  outerCategoryId?: string | number;
}): YTRequest<string[]> => {
  return {
    url: '/basic/platform/category/mapping/save',
    data,
  };
};

export const basicPlatformCategoryMappingDetail = (
  id: string | number | null,
): YTRequest<string[]> => {
  return {
    url: `/basic/platform/category/mapping/detail/${id}`,

    method: 'GET',
  };
};
// 校验选品市场类目是否存在映射关系
export const basicPlatformCategoryMappingValidate = (data: {
  innerCategoryId: string | number | undefined;
  platformType?: number;
}): YTRequest<string[]> => {
  return {
    url: '/basic/platform/category/mapping/exists',
    data,
  };
};

export const basicPlatformCategoryMappingDelete = (data: {
  ids: string;
  platformType?: number;
}): YTRequest<string[]> => {
  return {
    url: '/basic/platform/category/mapping/delete',
    data,
  };
};

export const platformCategoryMappingList =
  '/basic/platform/category/mapping/page';

export const basicPlatformCategoryMappingList = (data: {
  pageSize: number;
  page: number;
  platformType?: number;
  innerCategoryId: string;
}): YTRequest<string[]> => {
  return {
    url: platformCategoryMappingList,
    data,
  };
};
