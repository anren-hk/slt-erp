import { useQuery } from '@slt/net-query';
import {
  bmsHomepageMarketGoodsRecommend,
  type BmsHomepageMarketGoodsRecommendParams,
} from '@slt/services';

export const useRecommendGoods = (
  params: BmsHomepageMarketGoodsRecommendParams,
) => {
  const { data, isLoading } = useQuery(bmsHomepageMarketGoodsRecommend(params));

  return { data, isLoading };
};
