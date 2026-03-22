import { useMemo, useRef, useState } from 'react';
import type { BizTableRef } from '@slt/biz-ui';
import type { GoodsStoreInfoContext } from './context/PageContext';
import { GoodsStoreInfoContextProvider } from './context/PageContext';
import GoodsStoreInfoContent from './GoodsStoreInfoContent';
import type { PageType } from './utils/enum';
import { PlatformRollout, type PlatformRolloutRef } from '@/components/biz';
import { PlatformRolloutWayEnum } from '@slt/services';
import type { CommonRecord } from '@slt/base-utils';
import { FullSpin } from '@slt/base-ui';

export default function GoodsStoreInfo() {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const tableRef = useRef<BizTableRef<any>>(null);
  const platformRolloutRef = useRef<PlatformRolloutRef>(null);
  const searchParamsRef = useRef<CommonRecord>({});
  const [goodsStoreInfoFullLoading, setGoodsStoreInfoFullLoading] =
    useState(false);

  const [pageType, setPageType] = useState<PageType | null>(null);

  const contextValue: GoodsStoreInfoContext = useMemo(() => {
    return {
      tableRef,
      searchParamsRef,
      pageType,
      getContainer: () => wrapperRef.current as HTMLDivElement,
      setPageType,
      platformRolloutRef,
      setGoodsStoreInfoFullLoading,
    };
  }, [pageType]);

  return (
    <GoodsStoreInfoContextProvider value={contextValue}>
      <FullSpin spinning={goodsStoreInfoFullLoading} />
      <GoodsStoreInfoContent wrapperRef={wrapperRef} tableRef={tableRef} />
      <PlatformRollout
        ref={platformRolloutRef}
        rolloutWay={PlatformRolloutWayEnum.通用铺货资料}
        authCheck={false}
        maskArea="tabPage"
      />
    </GoodsStoreInfoContextProvider>
  );
}
