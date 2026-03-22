import type { CommonRecord } from '@slt/base-utils';

export type LifespanRangePickerFieldNames = {
  /** @default 'startTime' */
  start: string;
  /** @default 'endTime' */
  end: string;
  /** @default 'noExpiration' */
  longValid: string;
};

export type LifespanRangePickerProps = {
  /** 是否禁用 */
  disabled?: boolean;
  /** 是否隐藏长期有效勾选项
   * @default false
   */
  hideLongValid?: boolean;
  /** 传参是否添加时分秒 */
  needTime?: boolean;
  /** 有效期传参字段 */
  fieldNames?: LifespanRangePickerFieldNames;
  /** 是否需要最小日期 */
  needMinDate?: boolean;
  /** 勾选长期有效时，开始日期是否可修改
   * @default false
   * @description 策略选择生效日期时，勾选长期有效，开始日期需禁用
   * @description 选择证件有效期时，开始日期一直支持修改
   */
  singleSideEditable?: boolean;
  /** 有效期 */
  value?: CommonRecord;
  /**  */
  onChange?: (value?: CommonRecord) => void;
};

export type LifespanRangePickerValue = {
  /** 开始日期 */
  startDate?: string;
  /** 结束日期 */
  endDate?: string;
  /** 是否为长期有效 */
  checked?: boolean;
};
