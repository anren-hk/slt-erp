import { createCtx } from '@slt/utils';
import type {
  BmsMarketUserFavoriteGoodsPageDTO,
  BmsMarketUserFavoriteGoodsPageParams,
} from '@slt/services';

export interface CollectedGoodsContext {
  /**商品数据信息 */
  goodsList: BmsMarketUserFavoriteGoodsPageDTO;
  /**赋值商品数据 */
  setGoodsList: React.Dispatch<
    React.SetStateAction<BmsMarketUserFavoriteGoodsPageDTO>
  >;
  /**收藏商品查询表单数据 */
  goodsFormData: BmsMarketUserFavoriteGoodsPageParams;
  /**收藏商品查询表单赋值 */
  setGoodsFormData: React.Dispatch<
    React.SetStateAction<BmsMarketUserFavoriteGoodsPageParams>
  >;
  /**内容loading */
  collectedGoodsLoading: boolean;
  /**页码 */
  collectedGoodsPage: number;
  /**赋值页码 */
  setCollectedGoodsPage: React.Dispatch<React.SetStateAction<number>>;
  /**展示数量 */
  collectedGoodsPageSize: number;
  /**赋值展示数量 */
  setCollectedGoodsPageSize: React.Dispatch<React.SetStateAction<number>>;
}

const [useCollectedGoodsContext, CollectedGoodsProvider] =
  createCtx<CollectedGoodsContext>();

export { useCollectedGoodsContext, CollectedGoodsProvider };
