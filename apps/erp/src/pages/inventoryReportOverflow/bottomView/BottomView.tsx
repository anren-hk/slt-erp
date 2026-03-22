import { useCallback } from 'react';
import { Flex, CustomTabs } from '@slt/base-ui';
import { useBottomView } from './useBottomView';
import { TabsType, tabsTypeOptions } from '../constants';
import { ReceiptDetail } from './components';
import type { BottomViewProps } from '../type';
import { routerMap } from '@/router/routerMap';
import { SystemLogType } from '@slt/utils';
import { ERPOperateLogTabItemContent } from '@/components/biz/erpOperateLogTabItemContent/ERPOperateLogTabItemContent';

export const BottomView = (props: BottomViewProps) => {
  const { billId, activeKey, onTabChange, refresh } = useBottomView(props);

  const renderContent = useCallback(() => {
    switch (activeKey) {
      case TabsType.ReceiptDetail:
        return <ReceiptDetail billId={billId} refresh={refresh} />;
      case TabsType.OperateLog:
        return (
          <ERPOperateLogTabItemContent
            operateModule={routerMap.inventoryReportOverFlow.name}
            searchSource={SystemLogType.ERP}
            recordId={billId}
          />
        );
      default:
        return null;
    }
  }, [activeKey, billId, refresh]);

  return (
    <Flex className="h-full w-full bg-white" vertical>
      <CustomTabs
        activeKey={activeKey}
        onChange={onTabChange}
        items={tabsTypeOptions}
      />
      <Flex className="mx-xs h-full overflow-hidden" vertical>
        {renderContent()}
      </Flex>
    </Flex>
  );
};
