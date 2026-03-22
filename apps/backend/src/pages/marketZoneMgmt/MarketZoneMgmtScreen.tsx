import { Empty, Flex, Tabs, useAuthProps, type TabsProps } from '@slt/base-ui';
import { MarketBannerZoneType } from '@slt/services';
import { useMemo, useState } from 'react';
import { BannerZoneView } from './bannerZone/BannerZoneView';
import { MarketZoneType } from './constants';
import { ContentZoneView } from './contentZone/ContentZoneView';
import { useStyles } from './styles';

/**
 * @description 首页专区管理
 * @author anye
 * @date 2024-12-10
 */
const MarketZoneMgmtScreen = () => {
  const [activeTabKey, setActiveTabKey] = useState<string>();

  const { styles } = useStyles();
  const { hasAuth: showAdBanner } = useAuthProps({ authId: '844' });
  const { hasAuth: showEventBanner } = useAuthProps({ authId: '851' });
  const { hasAuth: showContentBanner } = useAuthProps({ authId: '858' });

  const tabItems = useMemo((): TabsProps['items'] => {
    return ([] as TabsProps['items'])
      ?.concat(
        showAdBanner
          ? [
              {
                label: '广告banner专区',
                key: MarketZoneType['广告banner专区'],
                children: (
                  <BannerZoneView zoneType={MarketBannerZoneType['广告']} />
                ),
              },
            ]
          : [],
      )
      .concat(
        showEventBanner
          ? [
              {
                label: '活动banner专区',
                key: MarketZoneType['活动banner专区'],
                children: (
                  <BannerZoneView zoneType={MarketBannerZoneType['活动']} />
                ),
              },
            ]
          : [],
      )
      .concat(
        showContentBanner
          ? [
              {
                label: '内容专区',
                key: MarketZoneType['内容专区'],
                children: <ContentZoneView />,
              },
            ]
          : [],
      );
  }, [showAdBanner, showContentBanner, showEventBanner]);

  return (
    <Flex vertical className="h-full w-full overflow-x-hidden">
      {tabItems?.length ? (
        <Tabs
          className={styles.tabs}
          items={tabItems}
          activeKey={activeTabKey}
          onChange={setActiveTabKey}
        />
      ) : (
        <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />
      )}
    </Flex>
  );
};

export default MarketZoneMgmtScreen;
