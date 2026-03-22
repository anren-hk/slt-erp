import { createCtx } from '@slt/utils';
import type { Dispatch, MutableRefObject, SetStateAction } from 'react';
import type { MarketQuerySelectedValue } from './MarketQuery.type';

export type MarketQueryContext = {
  intereactRef: MutableRefObject<boolean>;
  selectedData: MarketQuerySelectedValue;
  setSelectedData: Dispatch<SetStateAction<MarketQuerySelectedValue>>;
};

const [useMarketQueryContext, MarketQueryContextProvider] =
  createCtx<MarketQueryContext>();

export { MarketQueryContextProvider, useMarketQueryContext };
