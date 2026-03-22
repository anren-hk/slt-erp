import type { PlatformRolloutShopInfoData } from '@slt/services';
import { createCtx } from '@slt/utils';

export interface PlatformInfoContext {
  data?: PlatformRolloutShopInfoData;
}

const [usePlatformInfoContext, PlatformInfoContextProvider] =
  createCtx<PlatformInfoContext>();

export { usePlatformInfoContext, PlatformInfoContextProvider };
