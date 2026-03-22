import { isNaN } from 'lodash-es';
import { strPointShift } from './string';

type Key = string | number;

/**
 * @deprecated 分转换为元请使用convertFenToYuan
 */
export const convertToYuan = <T extends Key>(
  value?: Key,
  isReturnNumber = false,
): T => {
  const newValue = value || 0;
  const strValue = strPointShift(String(newValue), 'left', 2).toFixed(2);
  return (isReturnNumber ? Number(strValue) : strValue) as T;
};

/**
 * @deprecated 克转换为千克请使用convertGToKg
 */
export const convertToKg = (value?: string | number) => {
  if (!value) {
    return '';
  }
  return strPointShift(String(value), 'left', 3).toFixed(2);
};

/**
 * @description 判断传入值内容，返回有效值
 * @value
 * @returns 空字符串|undefined|null返回- , 其他值直接返回
 * @example
 * getValidatedValue(0) --> 0
 * getValidatedValue(NaN) --> 0
 * getValidatedValue('123') --> '123'
 * getValidatedValue('') --> '-'
 * getValidatedValue(undefined) --> '-'
 * getValidatedValue(null) --> '-'
 * getValidatedValue({ a: 1 }) --> { a: 1 }
 * getValidatedValue([1, 2]) --> [1, 2]
 */
export function getValidatedValue(value: any) {
  switch (typeof value) {
    case 'string': {
      return value === '' ? '-' : value;
    }
    case 'number': {
      return isNaN(value) ? 0 : value;
    }
    case 'undefined': {
      return '-';
    }
    case 'object': {
      return value === null ? '-' : value;
    }
    default: {
      return value;
    }
  }
}

/**
 * @Desc: 判断值是否为null或undefined
 * @return {boolean} true|false
 * @param {any} value
 */
export const isNullOrUndefined = (value: any) => {
  return value === null || value === undefined;
};
