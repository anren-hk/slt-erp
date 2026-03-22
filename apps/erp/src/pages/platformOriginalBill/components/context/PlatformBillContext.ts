import { createCtx } from '@slt/utils';
import type { PlatformBillType } from '../../constants';

export interface PlatformBillContext {
  platformType: PlatformBillType;
  platformSubType: number;
  updatePlatform: (type: PlatformBillType, subType: number) => void;
}

const [usePlatformBillContext, PlatformBillContextProvider] =
  createCtx<PlatformBillContext>();

export { usePlatformBillContext, PlatformBillContextProvider };
