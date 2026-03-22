import { Flex, CustomTabs } from '@slt/base-ui';
import { useBottomView } from './useBottomView';
import { ReceiptDetail } from './components';
import { routerMap } from '@/router/routerMap';
import { SystemLogType } from '@slt/utils';
import type { BottomViewProps } from '../types';
import { TabsType } from '../constants';
import { ERPOperateLogTabItemContent } from '@/components/biz/erpOperateLogTabItemContent/ERPOperateLogTabItemContent';

export const BottomView = (props: BottomViewProps) => {
  const { billId, activeKey, onTabChange, refresh } = useBottomView(props);

  const tabsTypeOptions = [
    {
      label: '单据明细',
      key: TabsType.ReceiptDetail,
      children: <ReceiptDetail billId={billId} refresh={refresh} />,
    },
    {
      label: '操作日志',
      key: TabsType.OperateLog,
      children: (
        <Flex className="h-full w-full px-xs">
          <ERPOperateLogTabItemContent
            operateModule={routerMap.otherOutWarehouse.name}
            searchSource={SystemLogType.ERP}
            recordId={billId}
          />
        </Flex>
      ),
    },
  ];

  return (
    <Flex className="h-full w-full bg-white" vertical>
      <CustomTabs
        activeKey={activeKey}
        onChange={onTabChange}
        items={tabsTypeOptions}
        className="tabs-full-height h-full"
      />
    </Flex>
  );
};
