import { useState } from 'react';
import { msgWarn } from '@slt/base-ui';
import { TabsType } from '../constants';
import { useOriginalOrderContext } from '../context/PageContext';

export const useBottomView = () => {
  const [activeKey, setActiveKey] = useState(TabsType.GoodsInfo);

  const { selectedRow } = useOriginalOrderContext();

  const onTabChange = (value: string) => {
    if (selectedRow) {
      setActiveKey(value as TabsType);
    } else {
      msgWarn('请先选择订单');
    }
  };

  return {
    activeKey,
    onTabChange,
  };
};
