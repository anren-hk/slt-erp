import type { RawValue } from '@slt/utils';
import type { CommonTableResultVO } from '../common.types';
import type { MarketGoodsSpuCardVO } from './marketHome.interface';
import type { BmsDistributionMallSearchVO } from './distribution.interface';

export enum MarketUserFavoriteTargetType {
  '供应商分销商城' = 1,
  '市场商品' = 2,
}

export type BmsMarketUserFavoriteAddParams = {
  targetType: MarketUserFavoriteTargetType;
  targetId: RawValue;
};

export type BmsMarketUserFavoriteCancelParams = {
  targetType: MarketUserFavoriteTargetType;
  targetIdList: Array<RawValue>;
};

export type BmsMarketUserFavoriteGoodsPageParams = {
  page?: number;
  pageSize?: number;
  userId?: number;
  tenantId?: number;
  searchKey?: string;
  supplierTenantId?: number;
  selected?: number;
  cooperateStatus?: number[];
  platformDataCompleteList?: number[];
  coverFareStatus?: number;
};

/**我的收藏商品返回的数据格式*/
export type BmsMarketUserFavoriteGoodsPageDTO = CommonTableResultVO<
  MarketGoodsSpuCardVO & { checked?: boolean }
>;

export type BmsMarketUserFavoriteSuppliersParams = {
  page?: number;
  pageSize?: number;
  userId?: number;
  tenantId?: number;
  searchKey?: string;
  cooperateStatus?: number;
};

export type BmsGoodsCandidatePoolCheckCooperationParams = {
  marketGoodsSpuIds: string;
  addWay: number;
};

/**我的收藏供应商返回的数据格式 */
export type BmsMarketUserFavoriteSuppliersDTO = CommonTableResultVO<
  BmsDistributionMallSearchVO & { checked?: boolean }
>;
