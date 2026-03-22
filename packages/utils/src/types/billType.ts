import type { CommonSelectEnumString } from './select';

/** 下拉选择-单据类型字段类型 */
export type BillTypeDataValue = {
  label: string;
  value: string;
  children?: CommonSelectEnumString;
  [key: string]: any;
};
