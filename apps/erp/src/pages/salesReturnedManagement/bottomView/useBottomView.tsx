import { useState } from 'react';
import { TabsType } from '../constants';
import type { BottomViewProps } from '../types';

export const useBottomView = (props: BottomViewProps) => {
  const [activeKey, setActiveKey] = useState(TabsType.ReceiptDetail);

  const onTabChange = (value: string) => {
    setActiveKey(value as TabsType);
  };

  return {
    ...props,
    activeKey,
    onTabChange,
  };
};
