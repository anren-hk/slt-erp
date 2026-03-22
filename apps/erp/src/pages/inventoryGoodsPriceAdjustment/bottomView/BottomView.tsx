import { useCallback } from 'react';
import { Flex, CustomTabs } from '@slt/base-ui';
import { useBottomView } from './useBottomView';
import { ReceiptDetail } from './components';
import { routerMap } from '@/router/routerMap';
import { SystemLogType } from '@slt/utils';
import type { BottomViewProps } from '../type';
import { TabsType, tabsTypeOptions } from '../constants';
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
            operateModule={routerMap.inventoryGoodsPriceAdjustment.name}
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
      <Flex className="mx-xs h-full" vertical>
        {renderContent()}
      </Flex>
    </Flex>
  );
};
