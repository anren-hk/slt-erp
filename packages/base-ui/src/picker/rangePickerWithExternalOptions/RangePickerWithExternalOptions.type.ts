import type { Dayjs } from 'dayjs';
import type { DateTimeRangeType } from '@slt/utils';
import { type RangePickerProps } from '../rangePicker/RangePicker.type';

export type DateOptionDTO = {
  /** 标识日期范围的key */
  key: DateTimeRangeType;
  /** 日期开始时间string */
  start: string;
  /** 日期结束时间string */
  end: string;
};

export type ExternalOptionDTO = {
  /** 外置日期快捷选项展示文案 */
  label: string;
  /** 外置日期快捷选项key */
  value: DateTimeRangeType;
};

export type RangePickerValueType = [Dayjs | null, Dayjs | null] | null;

export type RangePickerWithExternalOptionsProps = {
  /** 日期范围选择器外置快捷选项内容
   * @default [今天,近7天,近一月]
   */
  options?: ExternalOptionDTO[];
  /** 选择的日期 */
  value?: RangePickerValueType;
  /**  */
  onChange?: (value: RangePickerValueType, dateStrings: string[]) => void;
  /** 点击快捷选项后的回调(BizTable中要触发查询) */
  onClickOption?: () => void;
} & Omit<RangePickerProps, 'value' | 'onChange'>;
