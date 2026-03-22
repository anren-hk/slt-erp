import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import { useCallback } from 'react';

export const useToCombinedGood = () => {
  const { openTab } = useOpenTab();

  const handleToCombinedGood = useCallback(
    (goodsCode: string, distributionType: number) => {
      openTab(routerMap.combinationGoods.route, {
        tabSearch: {
          goodsCode,
          distributionType,
        },
      });
    },
    [openTab],
  );
  return { handleToCombinedGood };
};
