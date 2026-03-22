
import { useState } from 'react';
import type { BottomViewProps } from '../types';
import { TabsType } from '../constants';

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
