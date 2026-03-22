import { useCallback } from 'react';
import { Flex, CustomTabs } from '@slt/base-ui';
import { useBottomView } from './useBottomView';
import { TabsType, getTabsTypeOptions } from '../constants';
import { ReceiptDetail, RelevanceBill } from './components';
import type { BottomViewProps } from '../types';
import { ERPOperateLogTabItemContent } from '@/components/biz/erpOperateLogTabItemContent/ERPOperateLogTabItemContent';
import { routerMap } from '@/router/routerMap';
import { SystemLogType } from '@slt/utils';

export const BottomView = (props: BottomViewProps) => {
  const { billId, activeKey, onTabChange, ...restProps } = useBottomView(props);

  const renderContent = useCallback(() => {
    switch (activeKey) {
      case TabsType.ReceiptDetail:
        return <ReceiptDetail {...restProps} />;
      case TabsType.RelevanceBill:
        return <RelevanceBill billId={billId} />;
      case TabsType.Log:
        return (
          <ERPOperateLogTabItemContent
            operateModule={routerMap.salesReturnedList.name}
            searchSource={SystemLogType.ERP}
            recordId={billId}
          />
        );
      default:
        return null;
    }
  }, [activeKey, billId, restProps]);

  return (
    <Flex className="flex h-full w-full bg-white" vertical>
      <CustomTabs
        activeKey={activeKey}
        onChange={onTabChange}
        items={getTabsTypeOptions()}
      />
      <Flex className="mx-xs flex-1 overflow-hidden" vertical>
        {renderContent()}
      </Flex>
    </Flex>
  );
};
