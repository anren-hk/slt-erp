import type { PlatformRolloutRef } from '@/components/biz';
import type { BizTableRef } from '@slt/biz-ui';
import { createCtx } from '@slt/utils';
import type { PageType } from '../utils/enum';
import type { CommonRecord } from '@slt/base-utils';
import type { Dispatch } from 'react';

export interface GoodsStoreInfoContext {
  getContainer: () => HTMLDivElement;
  tableRef: React.RefObject<BizTableRef<any>>;
  searchParamsRef: React.MutableRefObject<CommonRecord>;
  pageType: PageType | null;
  setPageType: (pageType: PageType | null) => void;
  platformRolloutRef: React.RefObject<PlatformRolloutRef>;
  setGoodsStoreInfoFullLoading: Dispatch<boolean>;
}

const [useGoodsStoreInfoContext, GoodsStoreInfoContextProvider] =
  createCtx<GoodsStoreInfoContext>();

export { GoodsStoreInfoContextProvider, useGoodsStoreInfoContext };
