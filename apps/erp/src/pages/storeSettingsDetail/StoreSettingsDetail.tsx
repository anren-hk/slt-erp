import {
  Flex,
  FullSpin,
  Tabs,
  unsavedChangesDiscardConfirm,
  type TabsProps,
} from '@slt/base-ui';
import useStyles from './styles';
import { useEffect, useMemo, useState } from 'react';
import { DouYinForm } from './components/DouYinForm';
import { useActiveId, useTabSearch } from '@/store/system';
import { StoreSettingsTypeEnum } from './utils';
import { TaobaoForm } from './components/TaobaoForm';
import { usePlatformSort } from '@/hooks/bizHooks';
import { JingDongForm } from './components/JingDong';
import { YouZanForm } from './components/Youzan';
import { XiaoHongShuForm } from './components/XiaoHongShu';
import { WeixinXiaoDianForm } from './components/WeixinXiaoDian';
import { KuaiShouForm } from './components/KuaiShou';
import { PinDuoDuoForm } from './components/PinDuoDuo';
import { TmallForm } from './components/tmall/TmallForm';

/**
 * 铺货设置详情页面
 */
export default function StoreSettingsDetail() {
  const [selectedType, setSelectedType] = useState<StoreSettingsTypeEnum>();

  const { cx, styles } = useStyles();

  const { tabSearch, clear } = useTabSearch();

  const { isLoading, sortList } = usePlatformSort();

  useEffect(() => {
    if (tabSearch?.platformType) {
      setSelectedType(tabSearch.platformType as StoreSettingsTypeEnum);
      clear();
    }
  }, [tabSearch?.platformType, clear]);

  const items: TabsProps['items'] = useMemo(() => {
    return [
      {
        key: StoreSettingsTypeEnum.抖音,
        label: '抖音',
        children: <DouYinForm />,
      },
      {
        key: StoreSettingsTypeEnum.淘宝,
        label: '淘宝',
        children: <TaobaoForm />,
      },
      {
        key: StoreSettingsTypeEnum.京东,
        label: '京东',
        children: <JingDongForm />,
      },
      {
        key: StoreSettingsTypeEnum.拼多多,
        label: '拼多多',
        children: <PinDuoDuoForm />,
      },
      {
        key: StoreSettingsTypeEnum.有赞,
        label: '有赞',
        children: <YouZanForm />,
      },
      {
        key: StoreSettingsTypeEnum.小红书,
        label: '小红书',
        children: <XiaoHongShuForm />,
      },
      {
        key: StoreSettingsTypeEnum.微信小店,
        label: '微信小店',
        children: <WeixinXiaoDianForm />,
      },
      {
        key: StoreSettingsTypeEnum.快手,
        label: '快手',
        children: <KuaiShouForm />,
      },
      {
        key: StoreSettingsTypeEnum.天猫,
        label: '天猫',
        children: <TmallForm />,
      },
    ].sort((a, b) => sortList.indexOf(a.key) - sortList.indexOf(b.key));
  }, [sortList]);

  const activeId = useActiveId();

  const handleChangeType = async (key: StoreSettingsTypeEnum) => {
    const result = await unsavedChangesDiscardConfirm(activeId, false);

    if (result) {
      setSelectedType(key);
    }
  };

  return (
    <Flex className="relative h-full w-full">
      {isLoading ? (
        <FullSpin spinning={isLoading} />
      ) : (
        <Tabs
          className={cx('h-full w-full bg-white', styles.tabs)}
          activeKey={selectedType}
          items={items}
          onChange={(key) => handleChangeType(key as StoreSettingsTypeEnum)}
        />
      )}
    </Flex>
  );
}
