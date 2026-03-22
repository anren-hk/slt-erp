import type { PlatformRolloutRef } from '@/components/biz';
import { createCtx } from '@slt/utils';
import type { RefObject } from 'react';

export type MarketHomeContext = {
  /** 铺货弹窗ref */
  platformRolloutRef?: RefObject<PlatformRolloutRef>;
};

const [useMarketHomeContext, MarketHomeContextProvider] =
  createCtx<MarketHomeContext>();

export { useMarketHomeContext, MarketHomeContextProvider };
