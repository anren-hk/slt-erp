import { createCtx } from '@slt/utils';
import type { FormInstanceType } from './types';
import type { CommonRecord } from '@slt/base-utils';

export interface MobileFormContext<T> {
  form: FormInstanceType<T>;
}

const [useMobileFormContext, MobileFormContextProvider] =
  createCtx<MobileFormContext<CommonRecord>>();

export { useMobileFormContext, MobileFormContextProvider };
