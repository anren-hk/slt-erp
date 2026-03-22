import type { ReactElement } from 'react';
import type { DropdownProps } from 'antd';

export type TableOperationGroupProps = {
  /** 最多显示行数，默认显示一行 */
  maxRows?: number;
  /**
   * 操作列列宽
   * @default 200
   */
  actionColWidth?: number;
  /** 给子组件传递的相同的props */
  commonProps?: Record<string, any>;
  /**
   * 包裹子组件的容器
   * @default Space
   */
  component?: any;
  /**
   * 通过传入的配置项来渲染列表，避免在children中大量写三元来维护操作
   * * 优先级高于 children 为了兼容老代码，children并没有废弃，但不建议使用
   */
  operationList: OperationGroupListType[];
  dropdownProps?: Partial<DropdownProps>;
} & Record<string, any>;

export type OperationGroupListType = {
  key: string;
  label: ReactElement;
  show: boolean;
  authId?: string;
};
