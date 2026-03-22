import type { CommonRecord } from '@slt/base-utils';
import type { YTRequest } from '@slt/net';
import type {
  BatchOperationResultVO,
  CommonTableResultVO,
} from '../common.types';
import type {
  BmsBannerBossAddOrUpdateParams,
  BmsBannerBossDeleteParams,
  BmsBannerBossDetailByIdDTO,
  BmsBannerBossEnableParams,
  BmsBannerBossPageDTO,
  BmsBannerBossPageParams,
  BmsBannerSortParams,
  MarketBannerZoneType,
} from './banner.type';

/** 分页查询运营后台Banner */
export const bmsBannerBossPageUrl = '/bms/banner/boss/page';

/** 分页查询运营后台Banner */
export const bmsBannerBossPage = (
  data: BmsBannerBossPageParams,
): YTRequest<CommonTableResultVO<BmsBannerBossPageDTO>> => ({
  url: bmsBannerBossPageUrl,
  data,
});

/** 批量启用or禁用运营后台Banner */
export const bmsBannerBossEnable = (
  data: BmsBannerBossEnableParams,
): YTRequest<BatchOperationResultVO> => ({
  url: '/bms/banner/boss/enable',
  data,
});

/** 批量删除运营后台Banner */
export const bmsBannerBossDelete = (
  data: BmsBannerBossDeleteParams,
): YTRequest<boolean> => ({
  url: '/bms/banner/boss/delete',
  data,
});

/** 商城下拉框 */
export const bmsBannerSelectInputMore = (data?: {
  searchKey?: string;
  pageQuery?: boolean;
}): YTRequest<CommonRecord> => ({
  url: '/bms/banner/select/input/more',
  data,
});

/** 新增/修改商城banner */
export const bmsBannerBossAddOrUpdate = (
  data: BmsBannerBossAddOrUpdateParams,
): YTRequest<boolean> => ({
  url: '/bms/banner/boss/add/or/update',
  data,
});

/** 商城banner查看详情 */
export const bmsBannerBossDetailById = (data: {
  id: string;
}): YTRequest<BmsBannerBossDetailByIdDTO> => ({
  url: '/bms/banner/boss/detail/by/id',
  data,
});

/** 启用的Banner数量 */
export const bmsBannerCountEnable = (data: {
  type: MarketBannerZoneType;
}): YTRequest<number> => ({
  url: '/bms/banner/count/enable',
  data,
  method: 'GET',
});

/** Banner排序 */
export const bmsBannerSort = (
  data: BmsBannerSortParams,
): YTRequest<boolean> => ({
  url: '/bms/banner/sort',
  data,
});
