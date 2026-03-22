import { useTabSearchParams } from '@/store/system';
import { GoodsStoreInfoTabs } from './components/GoodsStoreInfoTabs';
import { useQuery } from '@slt/net-query';
import {
  basicGoodsSpuDetailById,
  findOne,
  PlatformRolloutWayEnum,
  type DistributionDetailDTO,
  type GoodsSpuVO,
} from '@slt/services';
import { Flex, Spin } from '@slt/base-ui';
import { GoodsStoreInfoContextProvider } from './context';
import { useCallback, useMemo, useRef } from 'react';
import { PlatformRollout, type PlatformRolloutRef } from '@/components/biz';

interface Props {
  type?: 'edit' | 'view';
}

export default function GoodsStoreInfoEdit(props: Props) {
  const { type = 'edit' } = props;
  const params = useTabSearchParams();
  const id = params.get('id') || '';

  const platformRolloutRef = useRef<PlatformRolloutRef>(null);

  const {
    data: platformInfo,
    isFirstLoading: isPlatformInfoLoading,
    reload,
  } = useQuery(findOne({ id: id }), {
    noCache: true,
  });

  const {
    data: goodsInfo,
    isFirstLoading: isGoodsInfoLoading,
    reload: reloadGoodsInfo,
  } = useQuery(
    basicGoodsSpuDetailById(
      { goodsId: platformInfo?.rolloutGoodsId || '' },
      true,
    ),
    {
      queryOptions: {
        enabled: !!platformInfo?.rolloutGoodsId,
      },
      noCache: true,
    },
  );

  /** 商品定价带入 */
  const processPlatformInfo = useCallback(
    (
      platformInfo: DistributionDetailDTO | undefined,
      goodsInfo: GoodsSpuVO | undefined,
    ) => {
      if (goodsInfo?.hasOwnProperty('price')) {
        if (platformInfo?.distributionSku) {
          platformInfo.distributionSku = platformInfo.distributionSku.map(
            (sku) => ({
              ...sku,
              pricingPrice: goodsInfo.price,
            }),
          );
        }
      }
      return platformInfo;
    },
    [],
  );

  const value = useMemo(() => {
    return {
      platformInfo: processPlatformInfo(platformInfo, goodsInfo),
      goodsInfo: goodsInfo,
      platformRolloutRef,
      reload,
      reloadGoodsInfo,
    };
  }, [processPlatformInfo, platformInfo, goodsInfo, reload, reloadGoodsInfo]);

  return isGoodsInfoLoading || isPlatformInfoLoading ? (
    <Flex justify="center" align="center" className="h-full w-full">
      <Spin />
    </Flex>
  ) : (
    <GoodsStoreInfoContextProvider value={value}>
      <GoodsStoreInfoTabs type={type} id={id} />
      <PlatformRollout
        ref={platformRolloutRef}
        rolloutWay={PlatformRolloutWayEnum.通用铺货资料}
        authCheck={false}
        maskArea="tabPage"
      />
    </GoodsStoreInfoContextProvider>
  );
}
