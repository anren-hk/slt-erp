import type { RangePickerProps as AntdRangePickerProps } from 'antd/es/date-picker';

export type RangePickerProps = {
  fieldNames?: {
    start: string;
    end: string;
  };
  format?: 'YYYY-MM' | 'YYYY-MM-DD' | 'YYYY-MM-DD HH:mm:ss';
  startFormat?:
  | 'YYYY-MM'
  | 'YYYY-MM-DD'
  | 'YYYY-MM-DD HH:mm:ss'
  | 'YYYY-MM-DD 00:00:00';
  endFormat?:
  | 'YYYY-MM'
  | 'YYYY-MM-DD'
  | 'YYYY-MM-DD HH:mm:ss'
  | 'YYYY-MM-DD 23:59:59';
  /**日期选择框的今天、昨天、本周...，是否需要存储为日期变量标识*/
  dateVariableConfig?: {
    /**记录标识值的表单name */
    formItemName: string;
  };
} & Omit<AntdRangePickerProps, 'format'>;
