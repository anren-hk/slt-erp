import { defaultAllTablePagination, type CommonRecord } from '@slt/base-utils';
import type { YTRequest } from '@slt/net';
import type { PlatformTypeEnum } from '@slt/utils';
import type {
  BasicPlatformRolloutAuthCheckDTO,
  BasicPlatformRolloutBaseConfGetDTO,
  BasicPlatformRolloutExecuteRolloutDTO,
  BasicPlatformRolloutExecuteRolloutParams,
  BasicPlatformRolloutGoodsDataSkuExtraDTO,
  BasicPlatformRolloutOperateBrandDTO,
  BasicPlatformRolloutPreCheckDTO,
  BasicPlatformRolloutPreCheckParams,
  BasicPlatformRolloutSupportTypesVO,
  BasicPlatformRolloutTaskProgressVO,
  PlatformCategoryItem,
  PlatformRolloutShopInfoDTO,
  UpdateMaterialReviewResponse,
} from './platform.interface';

/**
 * 获取店铺运费模板
 */
export const platformRolloutFareTemplates = (params: {
  shopId: string;
}): YTRequest<
  Array<{ platformFareTemplateId: string; platformFareTemplateName: string }>
> => {
  return {
    url: '/basic/platform/rollout/fare/templates',
    data: {
      ...params,
      page: defaultAllTablePagination.currentPage,
      pageSize: defaultAllTablePagination.pageSize,
    },
  };
};

/**
 * 获取平台铺货基础设置
 */
export const basicPlatformRolloutBaseConfGet = (
  platformType: PlatformTypeEnum,
): YTRequest<BasicPlatformRolloutBaseConfGetDTO> => {
  return {
    url: `/basic/platform/rollout/base/conf/${platformType}/get`,
    method: 'GET',
  };
};

/**
 * 更新平台铺货基础设置
 */
export const basicPlatformRolloutBaseConfUpdate = (params: {
  id: string;
  platformType: number;
  syncUpdateData: boolean;
  confValue: string;
}): YTRequest<boolean> => {
  return {
    url: '/basic/platform/rollout/base/conf/update',
    data: params,
  };
};

/**
 * 支持铺货的平台
 */
export const basicPlatformRolloutSupportTypes = (): YTRequest<
  Array<BasicPlatformRolloutSupportTypesVO>
> => {
  return {
    url: '/basic/platform/rollout/support/types',
    method: 'get',
  };
};

/**
 * 查询平台类目
 */
export const platformCategoryList = (params: {
  platformType: number;
  parentCategoryId: string;
}): YTRequest<PlatformCategoryItem[]> => {
  return {
    url: '/basic/platform/category/list',
    data: params,
  };
};

/**
 * 搜索平台类目
 */
export const platformCategorySearch = (params: {
  platformType: number;
  platformCategoryName: string;
}): YTRequest<Array<{ categories: PlatformCategoryItem[] }>> => {
  return {
    url: '/basic/platform/category/search',
    data: params,
  };
};

/**
 * 获取平台类目属性
 */
export const platformCategoryAttributes = <T>(data: {
  platformType: PlatformTypeEnum;
  categoryId: string;
  extend?: string;
}): YTRequest<T> => {
  return {
    url: '/basic/platform/category/property',
    data,
  };
};

/**
 *
 * @param params 获取平台属性值
 * @returns
 */

type Params = {
  platformType: PlatformTypeEnum;
  platformCategoryId: string;
  attributeId: string;
  attributeVal?: string;
};

export const getPlatformCategoryAttVal = <T>(data: Params): YTRequest<T> => {
  return {
    url: '/basic/platform/category/property/val',
    data,
  };
};

/**
 * 获取平台铺货资料详情
 */
export const platformRolloutShopInfo = (params: {
  platformType: number;
  platformDistributionSpuId: string;
}): YTRequest<PlatformRolloutShopInfoDTO> => {
  return {
    url: '/basic/platform/rollout/goods/data/get',
    data: params,
  };
};

/**
 * 保存平台铺货资料
 */
export const platformRolloutGoodsDataSave = (params: {
  platformType: number;
  platformDistributionSpuId: string;
  platformCategoryId: string;
  dataValue: string;
}): YTRequest<any> => {
  return {
    url: '/basic/platform/rollout/goods/data/save',
    data: params,
  };
};

/** 铺货前校验 */
export const basicPlatformRolloutPreCheck = (
  data: BasicPlatformRolloutPreCheckParams,
): YTRequest<BasicPlatformRolloutPreCheckDTO> => ({
  url: '/basic/platform/rollout/check',
  data,
});

/** 执行铺货 */
export const basicPlatformRolloutExecuteRollout = (
  data: BasicPlatformRolloutExecuteRolloutParams,
): YTRequest<BasicPlatformRolloutExecuteRolloutDTO> => ({
  url: '/basic/platform/rollout/execute/rollout',
  data,
});

/** 铺货任务进程 */
export const basicPlatformRolloutTaskProgress = (data: {
  taskIds: Array<string>;
}): YTRequest<Array<BasicPlatformRolloutTaskProgressVO>> => ({
  url: '/basic/platform/rollout/task/progress',
  data,
});

export const basicPlatformRolloutGoodsDataSkuExtra = (data: {
  platformType: number;
  platformDistributionSkuIds: string[];
}): YTRequest<{
  skuExtraInfoList: BasicPlatformRolloutGoodsDataSkuExtraDTO[];
}> => ({
  url: '/basic/platform/rollout/goods/data/sku/extra',
  data,
});

/** 铺货前合作和选品权限校验 */
export const basicPlatformRolloutAuthCheck = (data: {
  platformDistributionSpuIds: string[];
}): YTRequest<BasicPlatformRolloutAuthCheckDTO> => ({
  url: '/basic/platform/rollout/auth/check',
  data,
});

/** 铺货前信息预览 */
export const basicPlatformRolloutInfoPreview = (data: {
  rolloutWay: number;
  platformType: number;
  targetIds: string[];
}): YTRequest<BasicPlatformRolloutPreCheckDTO> => ({
  url: '/basic/platform/rollout/info/preview',
  data,
});

/** 铺货前平台商品确认 */
export const basicPlatformRolloutGoodsRecordQuery = (data: {
  rolloutWay: number;
  platformType: number;
  targetIds: string[];
}): YTRequest<BasicPlatformRolloutPreCheckDTO> => ({
  url: '/basic/platform/rollout/goods/record/query',
  data,
});

/** 铺货前信息预览修改 */
export const basicPlatformRolloutGoodsFixedDataUpdate = (data: {
  platformType: number;
  platformDistributionSpuIds: any[];
  fixedSpuDatas: any;
}): YTRequest<BasicPlatformRolloutPreCheckDTO> => ({
  url: '/basic/platform/rollout/goods/data/fixed/data/update',
  data,
});

/** 京东-可选经营品牌接口 */
export const basicJdRollJoutInvokeSellerOperateBrand = (data: {
  platformCategoryId: string;
  platformCategory3Id: string;
  shopId: string;
}): YTRequest<BasicPlatformRolloutOperateBrandDTO> => ({
  url: '/basic/jd/rollout/invoke/seller/operate/brand',
  data,
});

/** 更新铺货主图/详情图列表 */
export const basicPlatformRolloutUpdateMaterialReview = (data: {
  targetIds: string[];
  optType: number;
  rolloutWay: number;
}): YTRequest<UpdateMaterialReviewResponse> => ({
  url: '/basic/platform/rollout/update/material/review',
  data,
});

/** 更新铺货主图/详情图 */
export const basicPlatformRolloutExecuteMaterial = (
  data: CommonRecord,
): YTRequest<CommonRecord> => ({
  url: '/basic/platform/rollout/execute/update/material',
  data,
});
