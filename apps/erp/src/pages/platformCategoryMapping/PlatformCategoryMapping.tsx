import { Flex, FullSpin, Tabs, Typography, type TabsProps } from '@slt/base-ui';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { StoreSettingsTypeEnum } from '../storeSettingsDetail/utils';
import { useTabSearch } from '@/store/system';
import { usePlatformSort } from '@/hooks/bizHooks';
import useStyles from '../storeSettingsDetail/styles';
import MainContent, {
  type PlatformCategoryMappingMainContentRef,
} from './components/MainContent';
import TipsModal from './components/tipsModal';

const platformConfig = [
  { type: StoreSettingsTypeEnum.淘宝, label: '淘宝/天猫' },
  { type: StoreSettingsTypeEnum.京东, label: '京东' },
  { type: StoreSettingsTypeEnum.拼多多, label: '拼多多' },
  { type: StoreSettingsTypeEnum.小红书, label: '小红书' },
  { type: StoreSettingsTypeEnum.微信小店, label: '微信小店' },
  { type: StoreSettingsTypeEnum.快手, label: '快手' },
];

const PlatformCategoryMappingScreen = () => {
  const [selectedType, setSelectedType] = useState<StoreSettingsTypeEnum>();

  const mainContentRef = useRef<PlatformCategoryMappingMainContentRef>(null);
  const { tabSearch, clear } = useTabSearch();

  const { cx, styles } = useStyles();

  const { isLoading, sortList } = usePlatformSort();
  useEffect(() => {
    if (tabSearch?.platformType) {
      const type =
        StoreSettingsTypeEnum.天猫 === tabSearch?.platformType
          ? StoreSettingsTypeEnum.淘宝
          : tabSearch?.platformType;

      setSelectedType(type as StoreSettingsTypeEnum);
      clear();
    }
  }, [tabSearch?.platformType, clear]);

  const items: TabsProps['items'] = useMemo(() => {
    return platformConfig
      .map((item) => ({
        key: item.type,
        label: item.label,
        children: <MainContent ref={mainContentRef} platformType={item.type} />,
      }))
      .sort((a, b) => sortList.indexOf(a.key) - sortList.indexOf(b.key));
  }, [sortList]);

  const handleChangeType = useCallback(async (key: StoreSettingsTypeEnum) => {
    setSelectedType(key);
  }, []);

  return (
    <Flex className="relative h-full w-full">
      {isLoading ? (
        <FullSpin spinning={isLoading} />
      ) : (
        <Flex className="relative h-full w-full">
          <Tabs
            destroyInactiveTabPane
            className={cx('h-full w-full bg-white', styles.tabs)}
            activeKey={selectedType}
            items={items}
            onChange={(key) => handleChangeType(key as StoreSettingsTypeEnum)}
          />
          <TipsModal>
            {(onClick) => {
              return (
                <Typography.Link
                  className="absolute right-[30px] top-[15px]"
                  onClick={() => onClick()}
                >
                  平台类目映射说明
                </Typography.Link>
              );
            }}
          </TipsModal>
        </Flex>
      )}
    </Flex>
  );
};

export default PlatformCategoryMappingScreen;
