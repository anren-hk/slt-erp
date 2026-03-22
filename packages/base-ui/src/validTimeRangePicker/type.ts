import type { CommonRecord } from '@slt/base-utils';

export type ValidTimeRangePickerFieldNames = {
  /** @default 'startTime' */
  start: string;
  /** @default 'endTime' */
  end: string;
  /** @default 'noExpiration' */
  longValid: string;
};

export type ValidTimeRangePickerProps = {
  /**
   * 结束时间是否包含长期有效
   * @default false
   */
  includeLongValid?: boolean;
  /** 是否禁用 */
  disabled?: boolean;
  /** 是否隐藏长期有效勾选项
   * @default false
   */
  hideLongValid?: boolean;
  /** 传参是否添加时分秒 */
  needTime?: boolean;
  /** 有效期传参字段 */
  fieldNames?: ValidTimeRangePickerFieldNames;
  /** 有效期 */
  value?: CommonRecord;
  /**  */
  onChange?: (value?: CommonRecord) => void;
};

export type ValidTimeRangePickerValue = {
  /** 开始日期 */
  startDate?: string;
  /** 结束日期 */
  endDate?: string;
  /** 是否为长期有效 */
  checked?: boolean;
};
