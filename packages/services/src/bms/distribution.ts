import type { CommonRecord } from '@slt/base-utils';
import type { YTRequest } from '@slt/net';
import type { IOption } from '@slt/base-ui';
import type { CooperativeStatusEnum } from '@slt/utils';
import type {
  CommonTableRequestParams,
  CommonTableResultVO,
} from '../common.types';
import type {
  BmsDistributionMallGetParams,
  BmsDistributionMallSearchParams,
  BmsDistributionMallSearchVO,
  BmsDistributionMallSortParams,
  BmsDistributionMallUpdateParams,
  DistributionMallSkuVO,
  DistributionMallSpuVO,
  DistributionMallVO,
  MarketGoodsSpuInMallVO,
} from './distribution.interface';

/** 获取客户信息（获取自己的就不传） */
export const bmsDistributionMallGet = (
  params?: BmsDistributionMallGetParams,
): YTRequest<DistributionMallVO> => {
  return {
    url: '/bms/distribution/mall/get',
    data: params,
  };
};

/** 更新分销商城管理信息 */
export const bmsDistributionMallUpdate = (
  params: BmsDistributionMallUpdateParams,
): YTRequest<boolean> => {
  return {
    url: '/bms/distribution/mall/update',
    data: params,
  };
};

/** 商城专区查询 */
export const bmsDistributionMallSearch = (
  data: BmsDistributionMallSearchParams,
): YTRequest<CommonTableResultVO<BmsDistributionMallSearchVO>> => {
  return {
    url: '/bms/distribution/mall/search',
    data,
  };
};

/** 获取主营类目下拉框 */
export const bmsDistributionMallMainBusinessCategory = (): YTRequest<
  IOption[]
> => {
  return {
    url: '/bms/distribution/mall/main/business/category',
    data: {},
    method: 'GET',
  };
};

/** 分销商城商品SPU纬度列表查询 */
export const bmsDistributionMallSpuListUrl = '/bms/distribution/mall/spu/list';

/** 分销商城商品SPU纬度列表查询 */
export const bmsDistributionMallSpuList = (
  data: CommonRecord,
): YTRequest<CommonTableResultVO<DistributionMallSpuVO>> => ({
  url: bmsDistributionMallSpuListUrl,
  data,
});

/** 分销商城商品SKU纬度列表查询 */
export const bmsDistributionMallSkuListUrl = '/bms/distribution/mall/sku/list';

/** 分销商城商品SPU纬度列表查询 */
export const bmsDistributionMallSkuList = (
  data: CommonRecord,
): YTRequest<CommonTableResultVO<DistributionMallSkuVO>> => ({
  url: bmsDistributionMallSkuListUrl,
  data,
});

/** 分销商城商品置顶 */
export const bmsDistributionMallGoodsMallPin = (data: {
  ids: string;
}): YTRequest<boolean> => {
  return {
    url: '/bms/distribution/mall/goods/mall/pin',
    data,
  };
};

/** 分销商城商品取消置顶 */
export const bmsDistributionMallGoodsMallUnpin = (data: {
  ids: string;
}): YTRequest<boolean> => {
  return {
    url: '/bms/distribution/mall/goods/mall/unpin',
    data,
  };
};

/** 分销商城 - 获取置顶商品列表 */
export const bmsDistributionMallListMallPinGoods = (
  data: CommonTableRequestParams,
): YTRequest<CommonTableResultVO<MarketGoodsSpuInMallVO>> => {
  return {
    url: '/bms/distribution/mall/list/mall/pin/goods',
    data,
  };
};

/** 分销商城 - 置顶商品排序 */
export const bmsDistributionMallSort = (
  data: BmsDistributionMallSortParams,
): YTRequest<boolean> => {
  return {
    url: '/bms/distribution/mall/sort',
    data,
  };
};

/** 供应商专区获取待授权和已合作数量 */
export const bmsDistributionMallCooperateStatusCount = (data?: {
  contentZoneId?: string;
}): YTRequest<Record<CooperativeStatusEnum, number>> => {
  return {
    url: '/bms/distribution/mall/cooperate/status/count',
    data,
  };
};

/** 供应商分销商城下拉选项 */
export const bmsDistributionMallSelectList = (data?: {
  companyName?: string;
}): YTRequest<Array<{ key: string; value: string }>> => {
  return {
    url: '/bms/distribution/mall/select/list',
    data,
  };
};

/** 推广链接创建记录 */
export const bmsPromotionChannelCreateRecord = (data?: {
  operationType?: number;
  specOperationType?: string | null;
  inviteUserId?: string | number | undefined;
  inviteTenantId?: string | number | undefined;
  channelDetailId?: string | number | undefined;
}): YTRequest<any> => {
  return {
    url: '/bms/promotion/channel/create/record',
    data,
  };
};
