import { routerMap } from '@/router/routerMap';
import { DistributionTypeEnum, GoodsCombineType } from '@slt/utils';

export const getGoodsDetailRoute = (
  type: GoodsCombineType,
  distributionType: DistributionTypeEnum,
  id: string,
): { to: string; search: MainTab['search'] } => {
  if (type === GoodsCombineType.组合) {
    // 组合
    if (distributionType === DistributionTypeEnum.Owned) {
      return {
        to: routerMap.combinationGoodsView.route,
        search: {
          id,
        },
      };
    } else {
      return {
        to: routerMap.distributionCombinationGoodsView.route,
        search: {
          id,
        },
      };
    }
  }

  if (distributionType === DistributionTypeEnum.Distribution) {
    return {
      to: routerMap.distributionGoodsInfoView.route,
      search: {
        goodsId: id,
      },
    };
  }

  return {
    to: routerMap.goodsInfoView.route,
    search: {
      goodsId: id,
    },
  };
};
