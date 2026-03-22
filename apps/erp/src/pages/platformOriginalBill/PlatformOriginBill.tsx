import { Tabs } from '@slt/base-ui';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { DouyinBill } from './components/douyin/DouyinBill';
import { JDBill } from './components/jd/JdBill';
import { KuaishouBill } from './components/kuaishou/KuaishouBill';
import { OtherBill } from './components/other/OtherBill';
import { PddBill } from './components/pdd/PddBill';
import { TaobaoBill } from './components/taobao/TaobaoBill';
import { WechatBill } from './components/wechat/WechatBill';
import { createStyles } from 'antd-style';
import { PlatformBillType } from './constants';
import { useTabSearch } from '@/store/system';
import { PlatformBillContextProvider } from './components/context/PlatformBillContext';

// 左侧 Tab 配置
const leftTabItems = [
  {
    key: `${PlatformBillType.淘系账单}`,
    label: '淘系账单',
    children: <TaobaoBill />,
  },
  {
    key: `${PlatformBillType.京东账单}`,
    label: '京东账单',
    children: <JDBill />,
  },
  {
    key: `${PlatformBillType.拼多多账单}`,
    label: '拼多多账单',
    children: <PddBill />,
  },
  {
    key: `${PlatformBillType.抖音账单}`,
    label: '抖音账单',
    children: <DouyinBill />,
  },
  {
    key: `${PlatformBillType.快手账单}`,
    label: '快手账单',
    children: <KuaishouBill />,
  },
  {
    key: `${PlatformBillType.微信小店账单}`,
    label: '微信小店',
    children: <WechatBill />,
  },
  {
    key: `${PlatformBillType.其他平台账单}`,
    label: '其他平台账单',
    children: <OtherBill />,
  },
];

const PlatformOriginBill = () => {
  const [leftActiveKey, setLeftActiveKey] = useState<string>(
    `${PlatformBillType.淘系账单}`,
  );

  // Context 状态管理
  const [platformType, setPlatformType] = useState<PlatformBillType>(
    PlatformBillType.淘系账单,
  );
  const [platformSubType, setPlatformSubType] = useState<number>(1);

  const { styles } = useStyles();

  const { tabSearch } = useTabSearch<{
    platformType?: PlatformBillType;
  }>();

  useEffect(() => {
    if (tabSearch?.platformType) {
      setLeftActiveKey(tabSearch.platformType as unknown as string);
    }
  }, [tabSearch]);

  // 监听外层 tab 切换，更新 platformType
  useEffect(() => {
    const type = Number(leftActiveKey) as PlatformBillType;
    if (type !== platformType) {
      setPlatformType(type);
      // 切换平台时，重置 subType 为 1（默认第一个子类型）
      setPlatformSubType(1);
    }
  }, [leftActiveKey, platformType]);

  // 统一更新方法
  const updatePlatform = useCallback(
    (type: PlatformBillType, subType: number) => {
      setPlatformType(type);
      setPlatformSubType(subType);
    },
    [],
  );

  // Context value
  const contextValue = useMemo(
    () => ({
      platformType,
      platformSubType,
      updatePlatform,
    }),
    [platformType, platformSubType, updatePlatform],
  );

  return (
    <PlatformBillContextProvider value={contextValue}>
      <div className="flex h-full bg-white">
        {/* 左侧区域 */}
        <div className="w-full">
          <Tabs
            className={`tabs-full-height ${styles.tabs}`}
            activeKey={leftActiveKey}
            onChange={setLeftActiveKey}
            items={leftTabItems}
            tabPosition="left"
          />
        </div>
      </div>
    </PlatformBillContextProvider>
  );
};

const useStyles = createStyles(({ css }) => ({
  tabs: css`
    & > .ant-tabs-nav {
      margin-top: 12px;
    }
    & > .ant-tabs-content-holder > .ant-tabs-content > .ant-tabs-tabpane {
      padding: 0 12px;
    }
  `,
}));

export default PlatformOriginBill;
