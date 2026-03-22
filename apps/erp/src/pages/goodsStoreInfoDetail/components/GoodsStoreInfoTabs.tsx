import { useEffect, useMemo, useState } from 'react';
import {
  Button,
  Condition,
  Flex,
  Tabs,
  unsavedChangesDiscardConfirm,
  type TabsProps,
} from '@slt/base-ui';
import { GoodsStoreInfoForm } from './GoodsStoreInfoForm';
import useStyles from '../styles';
import { useActiveId, useTabSearch } from '@/store/system';
import { DouYinForm } from './platformInfo/douYin/DouYinForm';
import { TaoBaoForm } from './platformInfo/taoBao/TaoBaoForm';
import { PlatformTypeEnum } from '@slt/utils';
import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import { usePlatformSort } from '@/hooks/bizHooks';
import { PddForm } from './platformInfo/pdd/PddForm';
import { JingDongForm } from './platformInfo/jingDong/JingDongForm';
import { XiaoHongShuForm } from './platformInfo/xiaoHongShu/XiaoHongShuForm';
import { KwaiForm } from './platformInfo/kwai/KwaiForm';
import { WeiXinForm } from './platformInfo/weiXin/WeiXinForm';
import { YouZanForm } from './platformInfo/youZan/youZanForm';
import { TmallForm } from './platformInfo/tmall/TmallForm';

interface Props {
  type: 'add' | 'edit' | 'view';
  id?: string;
  copyId?: string;
}

export const GoodsStoreInfoTabs = (props: Props) => {
  const { type, id, copyId } = props;

  const [selectedType, setSelectedType] = useState('common');

  const { tabSearch, clear } = useTabSearch();

  const { sortList } = usePlatformSort();

  useEffect(() => {
    if (tabSearch?.activeType) {
      setSelectedType(`${tabSearch.activeType}`);
      clear();
    }
  }, [tabSearch?.activeType, clear]);

  const { styles, cx } = useStyles();

  const activeId = useActiveId();

  const handleChangeType = async (key: string) => {
    const result = await unsavedChangesDiscardConfirm(activeId, false);

    if (result) {
      setSelectedType(key);
    }
  };

  const items: TabsProps['items'] = useMemo(() => {
    const list: TabsProps['items'] = [
      {
        key: 'common',
        label: '通用平台资料',
        children: <GoodsStoreInfoForm id={id} copyId={copyId} type={type} />,
      },
    ];

    if (type === 'edit') {
      list.push(
        ...[
          {
            key: `${PlatformTypeEnum.抖音}`,
            label: '抖音',
            children: <DouYinForm />,
          },
          {
            key: `${PlatformTypeEnum.淘宝}`,
            label: '淘宝',
            children: <TaoBaoForm />,
          },
          {
            key: `${PlatformTypeEnum.拼多多}`,
            label: '拼多多',
            children: <PddForm />,
          },
          {
            key: `${PlatformTypeEnum.京东}`,
            label: '京东',
            children: <JingDongForm />,
          },
          {
            key: `${PlatformTypeEnum.小红书}`,
            label: '小红书',
            children: <XiaoHongShuForm />,
          },
          {
            key: `${PlatformTypeEnum.快手}`,
            label: '快手',
            children: <KwaiForm />,
          },
          {
            key: `${PlatformTypeEnum.视频号小店}`,
            label: '微信小店',
            children: <WeiXinForm />,
          },
          {
            key: `${PlatformTypeEnum.有赞}`,
            label: '有赞',
            children: <YouZanForm />,
          },
          {
            key: `${PlatformTypeEnum.天猫}`,
            label: '天猫',
            children: <TmallForm />,
          },
        ].sort((a, b) => sortList.indexOf(a.key) - sortList.indexOf(b.key)),
      );
    }

    return list;
  }, [copyId, id, sortList, type]);

  const { openTab } = useOpenTab();

  return (
    <Flex vertical className="h-full w-full">
      <Tabs
        className={cx('h-full w-full bg-white', styles.tabs)}
        destroyInactiveTabPane
        items={items}
        activeKey={selectedType}
        onChange={handleChangeType}
        tabBarExtraContent={{
          right:
            selectedType === 'common' ? null : (
              <Flex gap={8}>
                <Button
                  onClick={() =>
                    openTab(routerMap.productListingMgmt.route, {
                      search: {
                        activeTab: 'eCommercePlatformListingRecords',
                      },
                    })
                  }
                  authId="951"
                >
                  铺货记录
                </Button>
                <Button
                  type="primary"
                  onClick={() => {
                    openTab(routerMap.storeSettingsDetail.route, {
                      tabSearch: {
                        platformType: selectedType,
                      },
                    });
                  }}
                  authId="949"
                >
                  铺货设置
                </Button>
              </Flex>
            ),
        }}
      />
    </Flex>
  );
};
