import { DatePicker as AntdDatePicker } from 'antd';
import type { DatePickerProps as AntdDatePickerProps } from 'antd';
import { RangePicker } from './rangePicker/RangePicker';
import { forwardRef } from 'react';

/**
 * 包装 antd 的 DatePicker，并重写其 RangePicker 静态属性
 * 注意：不直接修改 AntdDatePicker，是因为直接修改会影响全局并导致 RangePicker 递归调用
 */
type LegacyPicker = any;
const DatePickerComponent = forwardRef<LegacyPicker, AntdDatePickerProps>(
  (props, ref) => {
    return <AntdDatePicker {...props} ref={ref} />;
  },
);

// 继承 antd DatePicker 的所有静态属性 (MonthPicker, WeekPicker 等)
Object.setPrototypeOf(DatePickerComponent, AntdDatePicker);

// 仅重写我们自定义的 RangePicker
DatePickerComponent.RangePicker = RangePicker;

export const DatePicker = DatePickerComponent;
export type DatePickerProps = AntdDatePickerProps;
