import { parseJSON } from '@slt/base-utils';
import type { LevelPriceFormValues } from '@slt/biz-ui';
import { useQuery } from '@slt/net-query';
import { basicGoodsDistributionLevelPriceFindOne } from '@slt/services';
import { useMemo } from 'react';

export const useDistributionLevelPriceConfig = (props: { type: number }) => {
  const { data: goodsDistributionLevelPrice, reload: reloadLevelPriceConfig } =
    useQuery(basicGoodsDistributionLevelPriceFindOne({ type: props.type }), {
      queryOptions: {
        enabled: !!props.type,
      },
    });

  const levelPriceConfig = useMemo(() => {
    if (!goodsDistributionLevelPrice) {
      return undefined;
    }

    return parseJSON<LevelPriceFormValues>(
      goodsDistributionLevelPrice.extensionRule,
      'object',
    );
  }, [goodsDistributionLevelPrice]);

  return {
    levelPriceConfig,
    reloadLevelPriceConfig,
  };
};
