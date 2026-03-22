import { createCtx } from '@slt/utils';

interface PageContext {
  /** 当前页面的id */
  id?: string | number;
}

const [usePageContext, PageContextProvider] = createCtx<PageContext>();

export { PageContextProvider, usePageContext };
