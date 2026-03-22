import { useCallback } from 'react';
import { Flex, CustomTabs } from '@slt/base-ui';
import { useBottomView } from './useBottomView';
import { TabsType, tabsTypeOptions } from '../constants';
import { GoodsInfo, type GoodsInfoProps } from './goodsInfo/GoodsInfo';
import { ReceiverInfo } from './receiverInfo/ReceiverInfo';
import { OperateLog } from './operateLog/OperateLog';

export const BottomView = (props: { goodsInfoProps: GoodsInfoProps }) => {
  const { goodsInfoProps } = props;
  const { activeKey, onTabChange } = useBottomView();

  const renderContent = useCallback(() => {
    switch (activeKey) {
      case TabsType.GoodsInfo:
        return <GoodsInfo {...goodsInfoProps} />;
      case TabsType.ReceiverInfo:
        return <ReceiverInfo />;
      case TabsType.OperateLog:
        return <OperateLog />;
      default:
        return null;
    }
  }, [activeKey, goodsInfoProps]);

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
