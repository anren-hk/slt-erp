import type { YTRequest } from '@slt/net';
import type { CommonTableResultVO } from '../common.types';
import type {
  BmsContentZoneBossGetByIdVO,
  BmsContentZoneBossPageParams,
  BmsContentZoneBossPageVO,
  BmsContentZoneBossUpdateParams,
  BmsContentZoneDetailBossPageMarketParams,
  BmsContentZoneDetailBossPageMarketVO,
  BmsContentZoneDetailBossPageSupplierParams,
  BmsContentZoneDetailBossPageSupplierVO,
  BmsContentZoneDetailBossSaveParams,
  BmsContentZoneDetailBossSortParams,
  MarketContentTargetType,
} from './content.type';

/** 内容专区分页 */
export const bmsContentZoneBossPageUrl = '/bms/content/zone/boss/page';

/** 内容专区分页 */
export const bmsContentZoneBossPage = (
  data: BmsContentZoneBossPageParams,
): YTRequest<CommonTableResultVO<BmsContentZoneBossPageVO>> => ({
  url: bmsContentZoneBossPageUrl,
  data,
});

/** 专区列表下拉框 */
export const contentZoneBossSelectInput = (data?: {
  searchKey?: string;
}): YTRequest<Array<{ key: string; value: string; extra: string }>> => ({
  url: '/bms/content/zone/boss/select/input',
  data,
});

/** 内容专区查看详情 */
export const bmsContentZoneBossGetById = (
  id: string,
): YTRequest<BmsContentZoneBossGetByIdVO> => ({
  url: `/bms/content/zone/boss/get/by/${id}`,
  method: 'GET',
});

/** 内容专区修改 */
export const bmsContentZoneBossUpdate = (
  data: BmsContentZoneBossUpdateParams,
): YTRequest<boolean> => ({
  url: '/bms/content/zone/boss/update',
  data,
});

/** 供应商专区详情列表 */
export const bmsContentZoneDetailBossPageSupplierUrl =
  '/bms/content/zone/detail/boss/page/supplier';

/** 供应商专区详情列表 */
export const bmsContentZoneDetailBossPageSupplier = (
  data: BmsContentZoneDetailBossPageSupplierParams,
): YTRequest<CommonTableResultVO<BmsContentZoneDetailBossPageSupplierVO>> => ({
  url: bmsContentZoneDetailBossPageSupplierUrl,
  data,
});

/** 保存专区详情内容 */
export const bmsContentZoneDetailBossSave = (
  data: BmsContentZoneDetailBossSaveParams,
): YTRequest<boolean> => ({
  url: '/bms/content/zone/detail/boss/save',
  data,
});

/** 批量移除专区内容 */
export const bmsContentZoneDetailBossDelete = (data: {
  ids: Array<string>;
  targetType: MarketContentTargetType;
}): YTRequest<boolean> => ({
  url: '/bms/content/zone/detail/boss/delete',
  data,
});

/** 专区详情内容排序 */
export const bmsContentZoneDetailBossSort = (
  data: BmsContentZoneDetailBossSortParams,
): YTRequest<boolean> => ({
  url: '/bms/content/zone/detail/boss/sort',
  data,
});

/** 商品专区详情列表 */
export const bmsContentZoneDetailBossPageMarketUrl =
  '/bms/content/zone/detail/boss/page/market';

/** 商品专区详情列表 */
export const bmsContentZoneDetailBossPageMarket = (
  data: BmsContentZoneDetailBossPageMarketParams,
): YTRequest<CommonTableResultVO<BmsContentZoneDetailBossPageMarketVO>> => ({
  url: bmsContentZoneDetailBossPageMarketUrl,
  data,
});
