import { useCallback } from 'react';
import { Flex, CustomTabs } from '@slt/base-ui';
import { useBottomView } from './useBottomView';
import { TabsType, tabsTypeOptions } from '../constants';
import { SkuInfo } from './skuInfo/SkuInfo';
import { ReceiverInfo } from './receiverInfo/ReceiverInfo';
import { OperateLog } from './operateLog/OperateLog';
import { AfterSaleBill } from './associatedAfterSaleBill';

export const BottomView = () => {
  const { activeKey, onTabChange } = useBottomView();

  const renderContent = useCallback(() => {
    switch (activeKey) {
      case TabsType.SkuInfo:
        return <SkuInfo />;
      case TabsType.ReceiverInfo:
        return <ReceiverInfo />;
      case TabsType.OperateLog:
        return <OperateLog />;
      case TabsType.AfterSaleBill:
        return <AfterSaleBill />;
      default:
        return null;
    }
  }, [activeKey]);

  return (
    <Flex className="h-full w-full" vertical>
      <CustomTabs
        activeKey={activeKey}
        onChange={onTabChange}
        items={tabsTypeOptions}
      />
      <Flex className="mx-xs flex-1 overflow-hidden" vertical>
        {renderContent()}
      </Flex>
    </Flex>
  );
};
