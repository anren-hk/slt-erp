import { useState } from 'react';
import { msgWarn } from '@slt/base-ui';
import { TabsType } from '@/pages/order/orderManagement/constants';
import { usePrintShipmentContext } from '../context/PageContext';

export const useBottomView = () => {
  const [activeKey, setActiveKey] = useState(TabsType.SkuInfo);

  const { selectedRow } = usePrintShipmentContext();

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
