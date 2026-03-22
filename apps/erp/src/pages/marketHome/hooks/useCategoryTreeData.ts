import { useQuery } from '@slt/net-query';
import { bossGoodsCategoryQueryTree } from '@slt/services';

export const useCategoryTreeData = () => {
  const { data = [], isLoading } = useQuery(
    bossGoodsCategoryQueryTree({
      goodsTypeId: '1',
      searchInputTree: true,
    }),
  );

  return { data, isLoading };
};
