import type { YTRequest } from '@slt/net';
import type { CommonTableResultVO } from '../common.types';
import type {
  BmsMarketGoodsCandidatePoolCardAddDistributionParams,
  BmsMarketGoodsCandidatePoolCheckParams,
  BmsMarketGoodsSpuBossSearchParams,
  BmsMarketGoodsSpuContentZoneSearchParams,
  BmsMarketGoodsSpuContentZoneSearchVO,
  BmsMarketGoodsSpuDistributionMallSearchDTO,
  BmsMarketGoodsSpuDistributionMallSearchParams,
  GoodsStickVO,
  MarketGoodsDetailVO,
  MarketGoodsSpuBossVO,
} from './marketGoods.interface';
import type {
  BmsHomepageMarketGoodsRecommendDTO,
  BmsHomepageMarketGoodsRecommendParams,
  BmsMarketGoodsCandidatePoolCardAddDistributionDTO,
  BmsMarketGoodsCandidatePoolCheckDTO,
  BmsMarketGoodsCandidatePoolListDTO,
  BmsMarketGoodsCandidatePoolListParams,
} from './marketHome.interface';
import type { CooperativeStatusEnum } from '@slt/utils';

/** 上架至选品市场的商品 */
export const bmsMarketGoodsSpuBossSearchUrl =
  '/bms/market/goods/spu/boss/search';

/** 上架至选品市场的商品 */
export const bmsMarketGoodsSpuBossSearch = (
  params?: BmsMarketGoodsSpuBossSearchParams,
): YTRequest<CommonTableResultVO<MarketGoodsSpuBossVO>> => {
  return {
    url: bmsMarketGoodsSpuBossSearchUrl,
    data: params,
  };
};

/**
 * 置顶
 */
export const bmsMarketGoodsSpuGoodsSticky = (params?: {
  idList: string[];
}): YTRequest<boolean> => {
  return {
    url: '/bms/market/goods/spu/market/pin',
    data: params,
  };
};

/**
 * 取消置顶
 */
export const bmsMarketGoodsSpuGoodsUnpin = (params?: {
  idList: string[];
}): YTRequest<boolean> => {
  return {
    url: '/bms/market/goods/spu/market/unpin',
    data: params,
  };
};

/**
 * 获取置顶商品
 */
export const bmsMarketGoodsSpuListStickyGoods = (): YTRequest<
  GoodsStickVO[]
> => {
  return {
    url: '/bms/market/goods/spu/list/market/pin/goods',
  };
};

/**
 * 设置标签
 */
export const bmsMarketGoodsSpuConfigLabel = (params: {
  idList: string[];
  tagIdList: string[];
}): YTRequest<boolean> => {
  return {
    url: '/bms/market/goods/spu/config/label',
    data: params,
  };
};

/**
 * 移除标签
 */
export const bmsMarketGoodsSpuRemoveLabel = (params: {
  idList: string[];
  tagIdList: string[];
}): YTRequest<boolean> => {
  return {
    url: '/bms/market/goods/spu/remove/label',
    data: params,
  };
};

/**
 * 确认审核
 */
export const bmsMarketGoodsSpuConfirmReview = (params: {
  idList: string[];
}): YTRequest<boolean> => {
  return {
    url: '/bms/market/goods/spu/confirm/review',
    data: params,
  };
};

/**
 * 批量设置异常
 */
export const bmsMarketGoodsSpuBatchUpdateException = (params: {
  idList: string[];
  deListingReasonIdList?: string[];
  offlineMessage?: string;
}): YTRequest<boolean> => {
  return {
    url: '/bms/market/goods/spu/batch/update/exception',
    data: params,
  };
};

/**
 * 排序
 */
export const bmsMarketGoodsSpuSort = (params: {
  cur?: string[];
  next?: string;
  pre?: string;
}): YTRequest<boolean> => {
  return {
    url: '/bms/market/goods/spu/sort',
    data: params,
  };
};

/** 获取推荐搜索词 */
export const bmsMarketGoodsSpuSearchBoxNameRecommend = (data: {
  keyword: string;
}): YTRequest<string[]> => {
  return {
    url: '/bms/market/goods/spu/search/box/name/recommend',
    data,
  };
};

/** 搜索落地页-商品查询 */
export const bmsMarketGoodsSpuSearch = (
  data: BmsHomepageMarketGoodsRecommendParams,
): YTRequest<BmsHomepageMarketGoodsRecommendDTO> => {
  return {
    url: '/bms/market/goods/spu/search',
    data,
  };
};

/** 获取待选品库数量 */
export const bmsMarketGoodsCandidatePoolCount = (): YTRequest<number> => {
  return {
    method: 'GET',
    url: '/bms/market/goods/candidate/pool/count',
  };
};

/** 获取商品详情数据 */
export const bmsMarketGoodsSpuDetail = (data: {
  id: string;
}): YTRequest<MarketGoodsDetailVO> => {
  return {
    url: `/bms/market/goods/spu/detail`,
    data,
  };
};

/** 加入分销 */
export const bmsMarketGoodsCandidatePoolAddDistribution = (data: {
  ids: string;
  source?: number;
}): YTRequest<boolean> => {
  return {
    url: `/bms/market/goods/candidate/pool/add/distribution`,
    data,
  };
};

/** 通用商品卡片 加分销 */
export const bmsMarketGoodsCandidatePoolCardAddDistribution = (
  data: BmsMarketGoodsCandidatePoolCardAddDistributionParams,
): YTRequest<BmsMarketGoodsCandidatePoolCardAddDistributionDTO> => {
  return {
    url: `/bms/market/goods/candidate/pool/card/add/distribution`,
    data,
  };
};

/** 加入待选品库 */
export const bmsMarketGoodsCandidatePoolAdd = (data: {
  ids: string;
  source?: number;
}): YTRequest<boolean> => {
  return {
    url: `/bms/market/goods/candidate/pool/add`,
    data,
  };
};

/** 待选品库 - check合作状态 */
export const bmsMarketGoodsCandidatePoolCheck = (
  data: BmsMarketGoodsCandidatePoolCheckParams,
): YTRequest<BmsMarketGoodsCandidatePoolCheckDTO> => {
  return {
    url: `/bms/market/goods/candidate/pool/check`,
    data,
  };
};

/** 批量移除待选品库商品 */
export const bmsMarketGoodsCandidatePoolRemove = (data: {
  ids: string;
  source?: number;
}): YTRequest<boolean> => {
  return {
    url: `/bms/market/goods/candidate/pool/remove`,
    data,
  };
};

/** 待选品库商品列表 */
export const bmsMarketGoodsCandidatePoolListUrl =
  '/bms/market/goods/candidate/pool/list';

/** 待选品库商品列表 */
export const bmsMarketGoodsCandidatePoolList = (
  data?: BmsMarketGoodsCandidatePoolListParams,
): YTRequest<Array<BmsMarketGoodsCandidatePoolListDTO>> => {
  return {
    url: bmsMarketGoodsCandidatePoolListUrl,
    data,
  };
};

/** 供应商分销商城-商品查询 */
export const bmsMarketGoodsSpuDistributionMallSearch = (
  data: BmsMarketGoodsSpuDistributionMallSearchParams,
): YTRequest<BmsMarketGoodsSpuDistributionMallSearchDTO> => {
  return {
    url: '/bms/market/goods/spu/distribution/mall/search',
    data,
  };
};

/** 内容专区-商品查询 */
export const bmsMarketGoodsSpuContentZoneSearch = (
  data: BmsMarketGoodsSpuContentZoneSearchParams,
): YTRequest<CommonTableResultVO<BmsMarketGoodsSpuContentZoneSearchVO>> => {
  return {
    url: '/bms/market/goods/spu/content/zone/search',
    data,
  };
};

/** 检查合作状态 */
export const bmsMarketCommonCheckSellerCooperateStatus = (data: {
  /** 选品市场 商品id */
  id: string;
}): YTRequest<{ status: CooperativeStatusEnum }> => {
  return {
    url: '/bms/market/common/check/seller/cooperate/status',
    data,
  };
};

/** 资料包打包下载 */
export const bmsMarketGoodsSpuPackage = (data: {
  id: string;
}): YTRequest<string> => {
  return {
    url: '/bms/market/goods/spu/package',
    data,
  };
};
