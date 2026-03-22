import { createCtx } from '@slt/utils';
import type { FinanceProjectType } from '@/components/biz/addFinanceProjectModal/types';

export type FinanceProjectContext = {
  projectType: FinanceProjectType;
};

const [useFinanceProjectContext, FinanceProjectContextProvider] =
  createCtx<FinanceProjectContext>();

export { FinanceProjectContextProvider, useFinanceProjectContext };
