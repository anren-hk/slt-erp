import { useMutation } from '@slt/net-query';
import {
  bmsMarketGoodsCandidatePoolAdd,
  bmsMarketGoodsCandidatePoolRemove,
  bmsMarketUserFavoriteAdd,
  bmsMarketUserFavoriteCancel,
  bmsMarketUserFavoriteSuppliers,
  bmsMarketUserFavoriteGoodsPage,
  bmsMarketGoodsCandidatePoolCheck,
  bmsMarketGoodsCandidatePoolCardAddDistribution,
  bmsMarketGoodsCandidatePoolAddDistribution,
} from '@slt/services';

export const useMarketGoodsActions = () => {
  // 收藏商品
  const { mutate: starGoods } = useMutation(bmsMarketUserFavoriteAdd);
  // 取消收藏商品
  const { mutate: unStarGoods } = useMutation(bmsMarketUserFavoriteCancel);

  // 加入待选品库
  const { mutate: addCandidatePool } = useMutation(
    bmsMarketGoodsCandidatePoolAdd,
  );
  // 移出待选品库
  const { mutate: removeCandidatePool } = useMutation(
    bmsMarketGoodsCandidatePoolRemove,
  );

  // 加入分销商品
  const { mutate: addDistribution } = useMutation(
    bmsMarketGoodsCandidatePoolAddDistribution,
  );

  /**TODO 下面请求换一个文件 */
  // 获取用户收藏供应商列表
  const { mutate: searchMarketUserFavoriteSuppliers } = useMutation(
    bmsMarketUserFavoriteSuppliers,
  );

  // 获取用户收藏商品列表
  const { mutate: searchMarketUserFavoriteGoodsPage } = useMutation(
    bmsMarketUserFavoriteGoodsPage,
  );

  const { mutate: goodsCandidatePoolCheckCooperation } = useMutation(
    bmsMarketGoodsCandidatePoolCheck,
  );

  //单个商品卡片加入分销
  const { mutate: goodsCandidatePoolCardAddDistribution } = useMutation(
    bmsMarketGoodsCandidatePoolCardAddDistribution,
  );

  return {
    addDistribution,
    starGoods,
    unStarGoods,
    addCandidatePool,
    removeCandidatePool,
    searchMarketUserFavoriteSuppliers,
    searchMarketUserFavoriteGoodsPage,
    goodsCandidatePoolCheckCooperation,
    goodsCandidatePoolCardAddDistribution,
  };
};
