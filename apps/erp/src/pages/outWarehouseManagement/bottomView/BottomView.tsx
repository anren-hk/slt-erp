import { useCallback } from 'react';
import { Flex, CustomTabs } from '@slt/base-ui';
import { useBottomView } from './useBottomView';
import { TabsType, tabsTypeOptions } from '../constants';
import { ReceiptDetail } from './components';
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
      case TabsType.OperateLog:
        return (
          <ERPOperateLogTabItemContent
            operateModule={routerMap.outWarehouseManagement.name}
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
        items={tabsTypeOptions}
      />
      <Flex className="mx-xs flex-1 overflow-hidden" vertical>
        {renderContent()}
      </Flex>
    </Flex>
  );
};
