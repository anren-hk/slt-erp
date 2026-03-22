import { Flex, Tabs } from '@slt/base-ui';
import { useEffect, useState } from 'react';
import { LoanBill } from './loanBill/LoanBill';
import { SafeWallet } from './safeWallet/SafeWallet';
import { RefundBill } from './refundBill/RefundBill';
import { platformBillSubType, PlatformBillType } from '../../constants';
import { useTabSearch } from '@/store/system';
import { usePlatformBillContext } from '../context/PlatformBillContext';

//tab：货款账单、结算后退款账单、安心钱包
const tabItems = [
  {
    key: `${platformBillSubType.快手货款账单}`,
    label: '货款账单',
    children: <LoanBill />,
  },
  {
    key: `${platformBillSubType.快手结算后退款账单}`,
    label: '结算后退款账单',
    children: <RefundBill />,
  },
  {
    key: `${platformBillSubType.快手安心钱包}`,
    label: '安心钱包',
    children: <SafeWallet />,
  },
];

export const KuaishouBill = () => {
  const [activeKey, setActiveKey] = useState(
    `${platformBillSubType.快手货款账单}`,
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
    updatePlatform(PlatformBillType.快手账单, subType);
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
