import type { IOption } from '@slt/base-ui';

/** 下拉选择--统一枚举格式类型 */
export type CommonSelectEnum<T> = {
  label: string;
  value: T;
};
/** 下拉选择字符串枚举格式类型 */
export type CommonSelectEnumString = CommonSelectEnum<string>;
/** 下拉选择数字枚举格式类型 */
export type CommonSelectEnumNumber = CommonSelectEnum<number>;

/** 下拉选择值的类型 */
export type CommonSelectValue =
  | Array<number | string | IOption>
  | number
  | string
  | IOption;
