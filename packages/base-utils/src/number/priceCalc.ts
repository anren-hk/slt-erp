/*
 * @Description: 金额转换 元/角/分/厘/毫
 */
import { isNil, isNaN, isNumber } from 'lodash-es';
import { correctNumPrecision } from './common';
import type { ValueType } from './common';
import { strPointShift } from '../string';
import { BASIC_PRICE_ACCURACY, symbols, units } from '../constants';

/**
 * 用于前端回显金额，以元为单位，保留两位小数
 * @param value 需转换的值
 * @param returnNumber 是否返回Number类型的值 (true: 100 --> 1, false: 100 --> 1.00)
 * @returns 分 --> 元
 * @example
 * convertFenToYuan(1) --> '0.01'
 * convertFenToYuan(100) --> '1'
 * convertFenToYuan(10, true) --> 0.1
 * convertFenToYuan(1000, true) --> 10
 */
export function convertFenToYuan(value: ValueType, returnNumber: true): number;
export function convertFenToYuan(
  value: ValueType,
  returnNumber?: false,
): string;
export function convertFenToYuan(
  value: ValueType,
  returnNumber?: boolean,
): number | string;
export function convertFenToYuan(
  value: ValueType,
  returnNumber = false,
): number | string {
  if (isNil(value) || isNaN(Number(value)) || value == 0) {
    return returnNumber ? 0 : '0.00';
  }

  const resPrice = correctNumPrecision(Number(value) / 100);
  const finalPrice = resPrice.toFixed(2);
  return returnNumber ? Number(finalPrice) : finalPrice;
}

/**
 * 用于前端回显金额，以元为单位，保留四位小数
 * @param value
 * @returns 毫 --> 元
 * @example
 * convertHaoToYuan(10000) --> 1
 * convertHaoToYuan(1) --> 0.0001
 */
export const convertHaoToYuan = (value: ValueType): number => {
  if (isNil(value) || isNaN(Number(value)) || value == 0) {
    return 0;
  }

  const resPrice = correctNumPrecision(Number(value) / 10000);
  return Number(resPrice.toFixed(4));
};

/**
 * 给后端传值，金额转换为整数 扩大100倍
 * @param value
 * @param returnNumber 是否返回number类型的数据
 * @returns 元 --> 分
 * @example
 * convertYuanToFen(1) --> 100
 * convertYuanToFen(100) --> 10000
 * convertYuanToFen(0.01, false) --> '1'
 * convertYuanToFen(1, false) --> '100'
 */
export function convertYuanToFen(value: ValueType, returnNumber?: true): number;
export function convertYuanToFen(value: ValueType, returnNumber: false): string;
export function convertYuanToFen(
  value: ValueType,
  returnNumber?: boolean,
): number | string;
export function convertYuanToFen(
  value: ValueType,
  returnNumber = true,
): number | string {
  let price = returnNumber ? 0 : '0.00';

  if (isNil(value) || isNaN(Number(value)) || value == 0) {
    return price;
  }

  price = correctNumPrecision(Number(value) * 100);
  if (returnNumber) {
    return price;
  } else {
    return String(price);
  }
}

/**
 * 给后端传值，金额转换为整数 扩大10000倍
 * @param value
 * @returns 元 --> 毫
 * @example
 * convertYuanToHao(1) --> 10000
 * convertYuanToHao(0.0001) --> 1
 */
export const convertYuanToHao = (value: ValueType): number => {
  if (isNil(value) || isNaN(Number(value)) || value == 0) {
    return 0;
  }

  return correctNumPrecision(Number(value) * 10000);
};

/**
 * @description 将传入值处理为金额(元)格式或-
 * @param value 需处理的内容
 * @param base 金额缩小倍数(传入10的1,10,100...倍) --> 小数点左移位数(默认100 --> 小数点移动两位)
 * @returns 处理后的值
 * @example
 * formatBasePrice(123) --> 1.23
 * formatBasePrice(123, 10) --> 12.3
 * formatBasePrice(123, 100) --> 1.23
 * formatBasePrice('-'); --> '-'
 * formatBasePrice(''); formatBasePrice(0); formatBasePrice(NaN); formatBasePrice('abc'); --> '0.00'
 */
export const formatBasePrice = (
  value: string | number,
  base = BASIC_PRICE_ACCURACY,
): number | '0.00' | '-' => {
  const zero_yuan = '0.00';

  /** proTable会把key值都没有的，赋值给上- */
  if (value === '-') {
    return value;
  }

  /** 数字类型判断 */
  const notNumber = !value || !isNumber(Number(value)) || isNaN(Number(value));
  if (notNumber) {
    return zero_yuan;
  }

  return strPointShift(String(value), 'left', Math.round(Math.log10(base)));
};

/**
 * @description 金额格式化 四舍五入 保留两位小数
 * @param value 需转换的金额值
 * @param base 金额缩小倍数(传入10的1,10,100...倍) --> 小数点左移位数(默认100 --> 小数点移动两位)
 * @returns 转换后的金额值
 * @example
 * formatPrice(); formatPrice(''); formatPrice('-'); --> '-'
 * formatPrice(123); formatPrice(123, 100); --> 1.23
 * formatPrice(NaN); formatPrice('abc'); formatPrice(0) --> '0.00'
 */
export const formatPrice = (
  value?: string | number,
  base = BASIC_PRICE_ACCURACY,
): string => {
  if (value === '' || value === undefined) {
    return '-';
  }

  const dealNum = formatBasePrice(value, base);
  const digits = 2;
  return typeof dealNum === 'string' ? dealNum : dealNum.toFixed(digits);
};

/**
 * @description 基于convertFenToYuan封装为值添加金额符号，可配置显示金额前缀或后缀
 * @param value 需转换为元的金额(单位分)
 * @param showConfig
 * showPrefix: 展示是否金额前缀符号[￥] 默认不展示
 * showSuffix  展示是否金额后缀符号[元] 默认不展示
 * @returns 添加符号后的金额
 * @example
 * formatShowPriceYuan(123) --> '1.23'
 * formatShowPriceYuan(100, { showPrefix: true }) --> '￥1.00'
 * formatShowPriceYuan(120, { showSuffix: true }) --> '1.20元'
 * formatShowPriceYuan(1, { showPrefix: true, showSuffix: true }) --> '￥0.01元'
 */
export const formatShowPriceYuan = (
  value: ValueType,
  showConfig?: {
    showPrefix?: boolean;
    showSuffix?: boolean;
  },
): string => {
  const result = convertFenToYuan(value);
  const { showPrefix = false, showSuffix = false } = showConfig || {};
  return `${showPrefix ? symbols.yuan : ''}${result}${
    showSuffix ? units.yuan : ''
  }`;
};
