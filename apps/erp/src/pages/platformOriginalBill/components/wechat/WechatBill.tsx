import { Flex, Tabs } from '@slt/base-ui';
import { useEffect, useState } from 'react';
import { CashFlow } from './cashFlow/CashFlow';
import { platformBillSubType, PlatformBillType } from '../../constants';
import { useTabSearch } from '@/store/system';
import { usePlatformBillContext } from '../context/PlatformBillContext';

const tabItems = [
  {
    key: `${platformBillSubType.微信视频号资金流水}`,
    label: '资金流水',
    children: <CashFlow />,
  },
];

export const WechatBill = () => {
  const [activeKey, setActiveKey] = useState(
    `${platformBillSubType.微信视频号资金流水}`,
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
    updatePlatform(PlatformBillType.微信小店账单, subType);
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
