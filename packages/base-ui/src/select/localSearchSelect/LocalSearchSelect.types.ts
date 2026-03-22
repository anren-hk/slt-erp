import type { ReactNode } from 'react';
import type { SelectProps } from 'antd';
import type { YTResponse } from '@slt/net';

export type LabeledValue = {
  label?: string;
  value?: string | number;
  disabled?: boolean;
  /** 额外内容 */
  extra?: ReactNode;
  [key: string]: any;
};

export type SearchParamsType = Record<string, any>;

/** onChange事件中value参数类型 */
export type SelectValueType = string | string[] | LabeledValue | LabeledValue[];

export interface LocalSearchProps<T> extends Omit<SelectProps, 'options'> {
  /** 已知下拉框内容 */
  options?: LabeledValue[];
  /**
   * 对下拉option对象数据解析key
   * @default label|value
   */
  fieldNames?: {
    label: string;
    value: string;
  };
  /** 互斥选项内容 */
  mutualExclusionOptions?: {
    optionVal: string;
    exclusionOptionVal: string;
  }[];
  /** 一次性请求远程数据接口参数 */
  extraParams?: SearchParamsType;
  /** 请求全部数据接口 */
  request?: (params?: SearchParamsType) => Promise<
    YTResponse<
      | LabeledValue[]
      | {
          list: LabeledValue[];
        }
    >
  >;
  value?: T;
  onChange?: (param: T) => void;
}
