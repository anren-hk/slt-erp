import { omitBy, isNil, isArray, isEmpty, isObject } from 'lodash-es';
import type { CommonRecord } from '../commonType';

/**
 * @description 对象转数组
 * @example const data = { 1: 'xxx' } ===> objectTransformArray(data) => [{ label: 'xxx', value: 1 }]
 */
export const objectTransformArray = <T>(
  obj: CommonRecord,
  data?: {
    label?: string;
    value?: string;
  },
): T[] => {
  const { label = 'label', value = 'value' } = data || {};
  return Object.entries(obj).map(
    ([key, val]) =>
      ({
        [label]: val,
        [value]: key,
      }) as T,
  );
};

/**
 * @description 处理列表后端返回数据字段不同
 * @param data  Record<string, any> 后端返回数据
 * @param str string 前端处理层级字符串
 * @param separator string 字符串分割符
 * @returns 处理之后的数据 T
 * @example const data = { a: { b: { c: 1 }}} ===> getValueByNestKey(data, 'a.b.c') => 1
 */
export const getValueByNestKey = <T>(
  data: CommonRecord,
  str: string,
  separator = '.',
): T => {
  return str.split(separator).reduce((total, item) => {
    return total[item] || {};
  }, data) as unknown as T;
};

/** @deprecated 方法名变更为getValueByNestKey，此方法将在下个版本移除 */
export const handleDataField = <T>(
  data: CommonRecord,
  str: string,
  separator = '.',
): T => {
  return getValueByNestKey<T>(data, str, separator);
};

/** 判断是否是object类型 */
export const isPlainObject = (value: unknown): value is object => {
  return Object.prototype.toString.call(value) == '[object Object]';
};

/**
 * @name 解析JSON字符串
 * @param str JSON字符串
 * @param type 解析后的数据类型，用于初始化返回 对象或者数组
 *
 * 注意：
 * 1. type请在非常确定数据类型的情况下使用，
 * 2. 会出现显式的传入了范型，但解析的结果是另一种类型的情况，请做好兼容处理
 * @returns T | null 解析后的数据
 */
export function parseJSON<T = unknown>(
  str: string | undefined | null,
): T | null;
export function parseJSON<T = unknown>(
  str: string | undefined | null,
  type: 'object' | 'array',
): T;
export function parseJSON<T = unknown>(
  str: string | undefined | null,
  type?: 'object' | 'array',
): T | null {
  const getEmpty = () => {
    if (type === 'array') {
      return [] as unknown as T;
    } else if (type === 'object') {
      return {} as unknown as T;
    } else {
      return null;
    }
  };

  if (isNil(str)) {
    return getEmpty();
  }

  try {
    return JSON.parse(str) as T;
  } catch {
    return getEmpty();
  }
}

/**
 * 判断 value 是否为空字符串.
 * @param value
 * @returns 返回boolean
 * @example
 * isEmptyStrings(null) => false
 * isEmptyStrings('') => true
 */
export const isEmptyStrings = (value: unknown): boolean => {
  return value === '';
};

/**
 * 过滤对象中的无效值：空字符串、null、undefined
 * @param values object对象
 * @returns 返回对象
 * @example
 * cleanValues({ a: '', b: null, c: undefined, d: 0, e: 111, f: {}, g: [] }) => { d: 0, e: 111, f: {}, g: [] }
 */
export const cleanValues = (
  values: Record<string | number, any>,
): Record<string | number, any> => {
  const isValidValue = (value: any) => isNil(value) || isEmptyStrings(value);
  return omitBy(values, isValidValue);
};

/**
 * 判断当前表单是否进行了查询
 * 通过过滤掉表单返回值中的无效值进行判断
 * @description 无效值包括(空字符串、空对象、空数组、null、undefined)
 * @param values 表单字段值
 * @returns - boolean
 */
export const judgeFormHasQueryValues = (
  values: Record<string, any>,
): boolean => {
  /**  是否存在筛选条件 - 过滤 null、undefined、空字符串 */
  const filterValues = cleanValues(values);

  /** 过滤空数组 */
  const filterEmptyArray = omitBy(filterValues, (value) =>
    isArray(value) ? !value.length : false,
  );

  /** 过滤空对象 */
  const filterEmptyObject = omitBy(filterEmptyArray, (value) =>
    isObject(value) ? !Object.keys(value).length : false,
  );

  const formSearched = !isEmpty(filterEmptyObject);

  return formSearched;
};

/**
 * 判断两个数组是否相等
 * @description 无效值包括(空数组、null、undefined)
 * @param array1 数组
 * @param array2 数组
 * @returns - boolean
 */
export const hasOverlap = <T>(array1: T[], array2: T[]): boolean => {
  const set = new Set(array1);
  for (const item of array2) {
    if (set.has(item)) {
      return true;
    }
  }
  return false;
};
