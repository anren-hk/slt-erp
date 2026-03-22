import {
  MarketContent,
  MarketFooter,
  MarketHeader,
  MarketSupplierInfo,
  PlatformRollout,
  type PlatformRolloutRef,
} from '@/components/biz';
import { useIsExistInviteParams } from '@/hooks/useIsExistInviteParams';
import { ConfigProvider, Flex, marketTheme } from '@slt/base-ui';
import { net } from '@slt/net';
import {
  bmsDistributionMallGet,
  bmsMarketGoodsSpuDetail,
  PlatformRolloutWayEnum,
  type DistributionMallVO,
  type MarketGoodsDetailVO,
  bmsPromotionChannelCreateRecord,
} from '@slt/services';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useDocumentTitle } from 'usehooks-ts';
import { GoodsDetailProvider } from './components/goodsDetailProvider/GoodsDetailProvider';
import { GoodsMainInfo } from './components/goodsMainInfo/GoodsMainInfo';
import { GoodsMoreInfo } from './components/goodsMoreInfo/GoodsMoreInfo';
import { useQuery } from '@slt/net-query';
import { isEmpty } from 'lodash-es';

/**
 * 选品市场-通用商品详情页面
 */
const GoodsDetail = () => {
  const [searchParams] = useSearchParams();
  const id = searchParams.get('id');
  const [inviteParams] = useIsExistInviteParams();
  const [goodsDetail, setGoodsDetail] = useState<
    MarketGoodsDetailVO | undefined
  >();
  const [mallDetail, setMallDetail] = useState<
    DistributionMallVO | undefined
  >();

  const platformRolloutRef = useRef<PlatformRolloutRef>(null);

  useDocumentTitle(
    `${goodsDetail?.spu?.platformDistributionSpuName?.concat(' - ') || ''}书链通选品市场`,
  );

  const queryParams = useMemo(() => {
    return {
      ...inviteParams,
      marketGoodsSpuId: id,
      operationType: 3,
    };
  }, [inviteParams, id]);

  useQuery(bmsPromotionChannelCreateRecord(queryParams), {
    queryOptions: {
      enabled: !isEmpty(inviteParams) && !!id,
    },
  });

  const getGoodsDetail = useCallback(
    async (goodsId: string | null | undefined) => {
      if (!goodsId) {
        return;
      }

      const { data, success } = await net.fetch<MarketGoodsDetailVO>(
        bmsMarketGoodsSpuDetail({ id: goodsId }),
      );
      if (success && data) {
        setGoodsDetail(data);
        const res = await net.fetch(
          bmsDistributionMallGet({
            id: String(data?.spu?.distributionMallId),
            // ...inviteParams,
          }),
        );
        if (res.success && res.data) {
          setMallDetail(res.data);
        }
      }
    },
    [],
  );

  useEffect(() => {
    getGoodsDetail(id);
  }, [getGoodsDetail, id]);

  const contextValue = useMemo(() => {
    return {
      goodsDetail,
      mallDetail,
      platformRolloutRef,
      setGoodsDetail,
      setMallDetail,
    };
  }, [goodsDetail, mallDetail]);

  return (
    <ConfigProvider theme={marketTheme}>
      <GoodsDetailProvider value={contextValue}>
        <MarketHeader />
        <Flex
          justify="center"
          style={{
            backgroundColor: 'white',
            padding: '12px 0 0',
          }}
        >
          <MarketSupplierInfo data={mallDetail} />
        </Flex>
        <Flex vertical>
          <MarketContent wrapperClassName="bg-fill-tertiary">
            <GoodsMainInfo />
            <GoodsMoreInfo />
          </MarketContent>
          <MarketFooter />
        </Flex>

        <PlatformRollout
          ref={platformRolloutRef}
          rolloutWay={PlatformRolloutWayEnum['选品市场商品详情']}
          authCheck={false}
          maskArea="body"
        />
      </GoodsDetailProvider>
    </ConfigProvider>
  );
};

export default GoodsDetail;
