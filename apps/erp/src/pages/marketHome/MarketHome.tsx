import {
  MarketWrapper,
  PlatformRollout,
  type PlatformRolloutRef,
} from '@/components/biz';
import { BackTop } from '@/components/biz/backTop/BackTop';
import { useAffixMarketHeaderShowInput } from '@/components/biz/marketWrapper/hooks/useAffixMarketHeader';
import AutomaticPopup from '@/index/components/automaticPopup/AutomaticPopup';
import { useAutomaticPopup } from '@/index/components/automaticPopup/useAutomaticPopup';
import { Flex, Partition } from '@slt/base-ui';
import { BannerType, PlatformRolloutWayEnum } from '@slt/services';
import { useTitle } from 'ahooks';
import { useMemo, useRef } from 'react';
import { BannerCarousel } from './components/bannerCarousel/BannerCarousel';
import { ExclusiveSuppliers } from './components/exclusiveSuppliers/ExclusiveSuppliers';
import { GoodsCategories } from './components/goodsCategories/GoodsCategories';
import { HotProductsArea } from './components/hotProductsArea/HotProductsArea';
import { HotRankings } from './components/hotRankings/HotRankings';
import { MarketInput } from './components/marketInput/MarketInput';
import { RecommendGoods } from './components/recommendGoods/RecommendGoods';
import { UserQuickAccess } from './components/userQuickAccess/UserQuickAccess';
import { MarketHomeContextProvider, type MarketHomeContext } from './contexts';
import { useStyles } from './MarketHome.styles';
import { NoticeSourceEnum } from '@/index/components/automaticPopup/constants';

const MarketHome = () => {
  const platformRolloutRef = useRef<PlatformRolloutRef>(null);

  const { styles } = useStyles();

  const [showModal, handleAnnouncementClose, currentAnnouncement] =
    useAutomaticPopup(NoticeSourceEnum.MarketHome);

  const marketHeaderProps = useAffixMarketHeaderShowInput();

  useTitle('首页 - 书链通选品市场');

  const contextValue = useMemo((): MarketHomeContext => {
    return { platformRolloutRef };
  }, []);

  return (
    <MarketHomeContextProvider value={contextValue}>
      <MarketWrapper marketHeaderProps={marketHeaderProps}>
        {showModal && currentAnnouncement ? (
          <AutomaticPopup
            announcement={currentAnnouncement}
            onClose={handleAnnouncementClose}
          />
        ) : null}
        <BackTop />
        <Flex justify="center">
          <MarketInput autoCompleteStyle={{ margin: '0 0 20px 0' }} />
        </Flex>
        <Flex gap={12} justify="center">
          <Flex
            className={styles.blockContainer}
            style={{ width: 280, padding: 16, backgroundColor: '#fff' }}
          >
            <Partition level={5} className="w-full !p-0" title="全部分类">
              <GoodsCategories />
            </Partition>
          </Flex>
          <Flex vertical gap={12}>
            <Flex
              className={styles.blockContainer}
              style={{
                width: 700,
                height: 303,
              }}
            >
              <BannerCarousel key="carousel" type={BannerType.CarouselBanner} />
            </Flex>
            <Flex
              className={styles.blockContainer}
              style={{
                width: 700,
                height: 176,
                backgroundColor: 'white',
              }}
            >
              <ExclusiveSuppliers />
            </Flex>
          </Flex>
          <Flex vertical gap={12} style={{ width: 280 }}>
            <Flex
              className={styles.blockContainer}
              style={{
                height: 303,
                padding: 8,
                background:
                  'linear-gradient(134.37deg, #E7F5FF 2.6%, #FFFFFF 100%)',
              }}
            >
              <UserQuickAccess />
            </Flex>
            <Flex className={styles.blockContainer} style={{ height: 175 }}>
              <BannerCarousel key="activity" type={BannerType.ActivityBanner} />
            </Flex>
          </Flex>
        </Flex>
        <Flex gap={12} justify="center">
          <Flex
            className={styles.blockContainer}
            style={{
              width: 280,
              background: 'linear-gradient(to bottom, #FFFBE6, #fff)',
            }}
          >
            <HotRankings />
          </Flex>
          <Flex
            className={styles.blockContainer}
            style={{
              width: 988,
              padding: 16,
              background: 'linear-gradient(to bottom, #FFF1F0, #fff)',
            }}
          >
            <HotProductsArea />
          </Flex>
        </Flex>
        <Flex style={{ margin: '4px 0 24px 0' }}>
          <RecommendGoods />
        </Flex>

        <PlatformRollout
          ref={platformRolloutRef}
          rolloutWay={PlatformRolloutWayEnum['选品市场商品卡片']}
          authCheck={false}
          maskArea="body"
        />
      </MarketWrapper>
    </MarketHomeContextProvider>
  );
};

export default MarketHome;
