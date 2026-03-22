import type { DefaultOptionType, CascaderProps } from '@slt/base-ui';
import type { AreaLevelType } from './enum';

export interface AreaOptionDTO {
  label: string;
  value: string;
  code: string;
  disabled?: boolean;
  children?: AreaOptionDTO[];
}

/** 地域级联组件props */
export type AreaSameProps = {
  options?: AreaOptionDTO[];
  /** 地域组件中value值为地域名; 为true时返回地域names和codes组成的对象, 且set值时必须传areaNames和areaCodes; 默认为false仅返回地域name */
  codeInValue?: boolean;
  cascaderProps?: CascaderProps;
  /** 展示的地域层级 */
  level?: AreaLevelType;
  /** 选择地域改变时的回调 */
  onAreaChange?: (
    value: Array<number | string> | undefined,
    selectedOptions: DefaultOptionType[],
  ) => void;
};

/** 地域表单项 值格式 */
export type AreaValueType = AreaCodeInValue | string[] | undefined;

export type AreaCodeInValue = {
  areaNames?: string[];
  areaCodes?: string[];
};

export interface AreaData {
  title: string;
  key: string;
  extra: Extra;
  children?: AreaData[];
}

interface Extra {
  level: number;
}
