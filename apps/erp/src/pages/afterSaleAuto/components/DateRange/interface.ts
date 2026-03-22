import type { DatePickerProps } from '@slt/base-ui';

/**
 * 日期范围选择组件接口定义
 */
export interface DateRangeProps extends React.RefAttributes<DatePickerProps> {
  /** 日期范围值 */
  value?: any;
  /** 日期范围值变化回调 */
  onChange?: (value: any, dateStrings: [string, string]) => void;
  /** 是否禁用 */
  disabled?: boolean;
  /** 组件尺寸 */
  size?: 'large' | 'middle' | 'small';
  /** 自定义类名 */
  className?: string;
  /** 自定义样式 */
  style?: React.CSSProperties;
  /** 日期禁用判断函数 */
  disabledDate?: (currentDate: any) => boolean;
  /** 额外属性 */
  [key: string]: any;
}
