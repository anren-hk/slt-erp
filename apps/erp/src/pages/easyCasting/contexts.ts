import { createCtx } from '@slt/utils';

export type EasyCastingContext = {
  onQueryCreditInfo: () => void;
};

const [useEasyCastingContext, EasyCastingContextProvider] =
  createCtx<EasyCastingContext>();

export { EasyCastingContextProvider, useEasyCastingContext };
