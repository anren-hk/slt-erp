import { Flex, Tabs } from '@slt/base-ui';
import { useEffect, useState } from 'react';
import { DayBill } from './dayBill/DayBill';
import { JDWallet } from './jdWallet/JDWallet';
import { platformBillSubType, PlatformBillType } from '../../constants';
import { useTabSearch } from '@/store/system';
import { usePlatformBillContext } from '../context/PlatformBillContext';

const tabItems = [
  {
    key: `${platformBillSubType.京东日账单}`,
    label: '京东日账单',
    children: <DayBill />,
  },
  {
    key: `${platformBillSubType.京东钱包}`,
    label: '京东钱包',
    children: <JDWallet />,
  },
];

export const JDBill = () => {
  const [activeKey, setActiveKey] = useState(
    `${platformBillSubType.京东日账单}`,
  );

  const { updatePlatform } = usePlatformBillContext();

  const { tabSearch } = useTabSearch<{
    platformSubType?: string;
  }>();

  useEffect(() => {
    if (tabSearch?.platformSubType) {
      setActiveKey(tabSearch.platformSubType);
    }
  }, [tabSearch]);

  // 监听子 tab 切换，更新 Context
  useEffect(() => {
    const subType = Number(activeKey);
    updatePlatform(PlatformBillType.京东账单, subType);
  }, [activeKey, updatePlatform]);

  return (
    <Flex className="h-full w-full" vertical>
      <Tabs
        className="tabs-full-height"
        items={tabItems}
        activeKey={activeKey}
        onChange={(key) => setActiveKey(key)}
      />
    </Flex>
  );
};
