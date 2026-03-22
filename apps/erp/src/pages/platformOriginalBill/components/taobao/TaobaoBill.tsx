import { Flex, Tabs } from '@slt/base-ui';
import { useEffect, useState } from 'react';
import { AlipayBill } from './alipayBill/AlipayBill';
import { WechatBill } from './wechatBill/WechatBill';
import { platformBillSubType, PlatformBillType } from '../../constants';
import { useTabSearch } from '@/store/system';
import { usePlatformBillContext } from '../context/PlatformBillContext';

const tabItems = [
  {
    key: `${platformBillSubType.淘系支付宝账单}`,
    label: '支付宝账单',
    children: <AlipayBill />,
  },
  {
    key: `${platformBillSubType.淘系微信账单}`,
    label: '微信账单',
    children: <WechatBill />,
  },
];

export const TaobaoBill = () => {
  const [activeKey, setActiveKey] = useState(
    `${platformBillSubType.淘系支付宝账单}`,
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
    updatePlatform(PlatformBillType.淘系账单, subType);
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
