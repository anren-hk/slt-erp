import type { PlatformRolloutRef } from '@/components/biz';
import type { DistributionMallVO, MarketGoodsDetailVO } from '@slt/services';
import { createCtx } from '@slt/utils';
import type { RefObject } from 'react';

type GoodsDetailContext = {
  goodsDetail: MarketGoodsDetailVO | undefined;
  mallDetail: DistributionMallVO | undefined;
  platformRolloutRef?: RefObject<PlatformRolloutRef>;
  setGoodsDetail?: React.Dispatch<
    React.SetStateAction<MarketGoodsDetailVO | undefined>
  >;
  setMallDetail?: React.Dispatch<
    React.SetStateAction<DistributionMallVO | undefined>
  >;
};

const [useGoodsDetailContext, GoodsDetailProvider] =
  createCtx<GoodsDetailContext>({
    goodsDetail: undefined,
    mallDetail: undefined,
  });

export { GoodsDetailProvider, useGoodsDetailContext };
