/*
 * @Description: 数值计算 - 公共方法
 */
import { format, evaluate } from 'mathjs';
import { isNil, isNaN } from 'lodash-es';

export const precision = 14;

export type ValueType = string | number | undefined;

export type DecimalPlacesType = 1 | 2 | 3 | 4 | 6 | 8;

/**
 * 处理最终数据精度问题 如0.3000000004 -> 0.3
 * 需要注意一点：precision 我们默认设置为14 但是针对BigNumbers 需要根据实际情况动态传入precision
 * 例如: correctNumPrecision(9999999990000/10000, 14) 建议超过亿级的计算 precision设置为14
 * @param num
 * @param numberPrecision
 * @returns
 */
export const correctNumPrecision = (
  num: number,
  numberPrecision = precision,
): number => {
  return +format(num, { precision: numberPrecision });
};

/**
 * @description 数值小数精度处理
 * @param num 需要处理精度的数值
 * @param decimalPlaces 需要保留的小数位数，当前支持1-4位小数
 * @return 处理后的值
 * @example
 * retainNumberFourDecimal(78.79202, 4) --> 78.792
 * retainNumberFourDecimal(78.79212, 2) --> 78.79
 * retainNumberFourDecimal(78.79218) --> 78.79
 */
export const retainFixedDecimalPlaces = (
  num: number,
  /** 保留的小数位 */
  decimalPlaces: DecimalPlacesType = 2,
) => {
  return (
    Math.round(correctNumPrecision(num, 20) * Math.pow(10, decimalPlaces)) /
    Math.pow(10, decimalPlaces)
  );
};

export const retainNumberSixDecimal = (
  num: number,
  decimalPlaces: DecimalPlacesType = 6,
): string => {
  // 非num或者inFinite数，默认为0
  if (Number.isNaN(num) || !Number.isFinite(num)) {
    num = 0;
  }
  return retainFixedDecimalPlaces(num, 6).toFixed(decimalPlaces);
};

/**
 * @description 数值精度处理: 使用10000精度，四舍五入移除4位精度的问题
 * @param num 需要处理精度的数值
 * @return 处理后的值
 * @example
 * retainNumberFourDecimal(78.79202) --> 78.792
 * retainNumberFourDecimal(78.79212) --> 78.7921
 * retainNumberFourDecimal(78.79218) --> 78.7922
 * retainNumberFourDecimal(19.24995) --> 19.2499
 */
export const retainNumberFourDecimal = (num: number): number => {
  return retainFixedDecimalPlaces(num, 4);
};

/**
 * @description 数值精度处理: 使用10000精度，四舍五入移除4位精度的问题
 * @example
 * retainNumberFourDecimalV2(19.24995) --> 19.25
 * retainNumberFourDecimalV2(19.24991) --> 19.2499
 */
export const retainNumberFourDecimalV2 = (num: number): number => {
  return Math.round(+correctNumPrecision(num) + 'e' + 4) / Math.pow(10, 4);
};

/**
 * @description 数值精度处理: 使用100精度，四舍五入移除2位精度的问题
 * @param num 需要处理精度的数值
 * @return 处理后的值
 * @example
 * retainNumberTwoDecimal(78.702) --> 78.7
 * retainNumberTwoDecimal(78.712) --> 78.71
 * retainNumberTwoDecimal(78.718) --> 78.72
 */
export const retainNumberTwoDecimal = (num: number): number => {
  // 非num或者inFinite数，默认为0
  if (Number.isNaN(num) || !Number.isFinite(num)) {
    num = 0;
  }
  return retainFixedDecimalPlaces(num, 2);
};

/**
 * @description 数值精度处理: 使用科学计数法，四舍五入移除精度问题
 * @example
 * retainNumberTwoDecimalV2(19.2995) --> 19.30
 */
export const retainNumberTwoDecimalV2 = (num: number): number => {
  return Math.round(Number(correctNumPrecision(num) + 'e2')) / Math.pow(10, 2);
};

/**
 * @description 数值转换(放大/缩小指定倍数)
 * @param num 需要转换的数值
 * @param opt 转换操作：乘/除
 * @param ratio 转换比例
 * @returns number
 * @example
 * convertNumber(123, 'plus') --> 12300
 * convertNumber(123, 'minus') --> 1.23
 * convertNumber(123, 'plus', 1000) --> 123000
 * convertNumber(123, 'minus', 1000) --> 0.123
 */
export const convertNumber = (
  num: ValueType,
  opt: 'plus' | 'minus',
  ratio = 100,
): number => {
  const optMap = {
    plus: correctNumPrecision(Number(num || 0) * ratio, precision),
    minus: correctNumPrecision(Number(num || 0) / ratio, precision),
  };
  return opt ? optMap[opt] : correctNumPrecision(Number(num || 0), precision);
};

/**
 * @description 处理数字千分位
 * @param num
 * @returns 处理后的字符串
 * @example
 * formatNumToThousands(123456) --> '123,456'
 * formatNumToThousands(0.123456) --> '0.123,456'
 * formatNumToThousands(-123456.123456) --> '-123,456.123,456'
 */
export const formatNumToThousands = (num: string | number): string => {
  if (isNil(num) || isNaN(Number(num)) || num == 0) {
    return '0';
  }
  return (num + '').replace(/(\d{1,3})(?=(\d{3})+(?:$|\.))/g, '$1,');
};

/**
 * @Desc: 字符串表达式运算
 * @description: 参与计算的字符串理论上不能超过最大安全数，超过小数可能会丢失
 * @return {string} 计算结果
 * @param {string} expressions 计算表达式或数字字符串
 * @param {number} precision 计算精度，默认保留小数点后两位
 * @example bigNumberCalc("'634.3454' + '111.36'", 2)
 */
export const bigNumberCalc = (expressions: string, precision = 2): string => {
  return evaluate(expressions).toFixed(precision);
};

export const toNumber = (num: ValueType) => {
  const newNumber = Number(num);
  if (isNaN(newNumber)) {
    return undefined;
  } else {
    return newNumber;
  }
};

/**
 * 给传入数字的小数部分补0
 * @param num
 * @param precision 小数位数，默认两位小数
 * @returns string 补0后的数字字符串
 */
export const decimalSupplementZero = (
  num: number,
  precision: DecimalPlacesType = 2,
): string => {
  const value = Number.isNaN(num) || !Number.isFinite(num) ? 0 : num;
  const formattedNum = retainFixedDecimalPlaces(value, precision);

  const numStr = String(formattedNum);
  const decimalIndex = numStr.indexOf('.');

  if (decimalIndex === -1) {
    // 传入整数
    return numStr + '.' + '0'.repeat(precision);
  }

  // 提取小数部分
  const currentDecimal = numStr.substring(decimalIndex + 1);
  const digitNum = precision - currentDecimal.length;

  return digitNum > 0 ? numStr + '0'.repeat(digitNum) : numStr;
};
