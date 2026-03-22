import { Flex, Tabs } from '@slt/base-ui';
import { useEffect, useState } from 'react';
import { LoanBill } from './loanBill/LoanBill';
import { platformBillSubType, PlatformBillType } from '../../constants';
import { useTabSearch } from '@/store/system';
import { usePlatformBillContext } from '../context/PlatformBillContext';

const tabItems = [
  {
    key: `${platformBillSubType.拼多多货款账单}`,
    label: '货款账单',
    children: <LoanBill />,
  },
];

export const PddBill = () => {
  const [activeKey, setActiveKey] = useState(
    `${platformBillSubType.拼多多货款账单}`,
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
    updatePlatform(PlatformBillType.拼多多账单, subType);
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
