import type React from 'react';

export interface Strategy {
  value: string | number;
  title: string;
  description: string;
  disabled?: boolean;
  tooltip?: React.ReactNode;
}

export interface StrategySelectorProps {
  /** 可选项数据源 */
  options: readonly Strategy[];
  /** 当前选中的值 */
  value?: string;
  /** 默认选中的值 */
  defaultValue?: string;
  /** 选项变化时的回调函数 */
  onChange?: (value: string) => void;
  /** 是否禁用 */
  disabled?: boolean;
  /** 没有数据时显示的内容 */
  placeholder?: string;
}
