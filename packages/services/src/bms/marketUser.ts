import type { YTRequest } from '@slt/net';
import type {
  BmsMarketUserFavoriteAddParams,
  BmsMarketUserFavoriteCancelParams,
  BmsMarketUserFavoriteGoodsPageDTO,
  BmsMarketUserFavoriteGoodsPageParams,
  BmsMarketUserFavoriteSuppliersDTO,
  BmsMarketUserFavoriteSuppliersParams,
} from './marketUser.interface';

/** 添加收藏 */
export const bmsMarketUserFavoriteAdd = (
  data: BmsMarketUserFavoriteAddParams,
): YTRequest<boolean> => {
  return {
    url: '/bms/market/user/favorite/add',
    data,
  };
};

/** 批量取消收藏 */
export const bmsMarketUserFavoriteCancel = (
  data: BmsMarketUserFavoriteCancelParams,
): YTRequest<boolean> => {
  return {
    url: '/bms/market/user/favorite/cancel',
    data,
  };
};

/** 获取用户收藏商品列表 */
export const bmsMarketUserFavoriteGoodsPage = (
  data: BmsMarketUserFavoriteGoodsPageParams,
): YTRequest<BmsMarketUserFavoriteGoodsPageDTO> => {
  return {
    url: '/bms/market/user/favorite/goods',
    data,
  };
};

/** 获取用户收藏供应商列表 */
export const bmsMarketUserFavoriteSuppliers = (
  data: BmsMarketUserFavoriteSuppliersParams,
): YTRequest<BmsMarketUserFavoriteSuppliersDTO> => {
  return {
    url: '/bms/market/user/favorite/suppliers',
    data,
  };
};
