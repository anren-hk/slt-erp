import { useState } from 'react';
import { msgWarn } from '@slt/base-ui';
import { TabsType } from '../constants';
import { useOrderContext } from '../context/PageContext';

export const useBottomView = () => {
  const [activeKey, setActiveKey] = useState(TabsType.SkuInfo);

  const { selectedRow } = useOrderContext();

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
