import { createCtx } from '@slt/utils';
import type { NetQueryContext } from './types/common';

const [useNetQueryContext, NetQueryContextProvider] =
  createCtx<NetQueryContext>();

export { NetQueryContextProvider, useNetQueryContext };
