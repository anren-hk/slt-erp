/*
 * @Description: 重量转换 吨(t)/千克(kg)/克(g)/毫克(mg)
 */
import { isNil, isBoolean } from 'lodash-es';
import {
  correctNumPrecision,
  retainFixedDecimalPlaces,
  toNumber,
} from './common';
import type { ValueType } from './common';
import { units } from '../constants';

/**
 * 前端回显重量, 克转换为千克，缩小1000倍
 * @param value
 * @returns g --> kg
 * @example
 * convertGToKg(1) --> 0.001
 * convertGToKg(1000) --> 1
 */
export const convertGToKg = (value: ValueType): number => {
  if (isNil(value) || isNaN(Number(value)) || value == 0) {
    return 0;
  }

  const resWeight = correctNumPrecision(Number(value) / 1000);
  return retainFixedDecimalPlaces(resWeight, 3);
};

/**
 * 给后端传值(整数)，千克转换为克，放大1000倍
 * @param value
 * @returns kg --> g
 * @example
 * convertKgToG(1) --> 1000
 * convertKgToG(0.001) --> 1
 */
export const convertKgToG = (value: ValueType): number => {
  if (isNil(value) || isNaN(Number(value)) || value == 0) {
    return 0;
  }
  return correctNumPrecision(Number(value) * 1000);
};

/**
 * 重量值克转千克后保留两位小数(展示用), 配置展示后缀符号
 * @param value 需转换为千克的重量值(单位克)
 * @param unit 后缀符号展示, 不传则默认无后缀, 传true则使用默认后缀(kg), 传字符串则为自定义符号
 * @returns string
 */
export const formatShowWeight = (
  value: ValueType,
  unit?: true | string,
): string => {
  const result = convertGToKg(value).toFixed(2);
  let unitText = '';
  if (!isNil(unit)) {
    unitText = isBoolean(unit) ? `(${units.kg})` : unit;
  }

  return `${result}${unitText}`;
};

/**格式化重量展示，默认保留4位小数 */
export const formatShowWeightV2 = (value: ValueType, fractionDigits = 4) => {
  if (isNil(value) || value === '') {
    return '-';
  }
  return toNumber(value)?.toFixed(fractionDigits);
};
