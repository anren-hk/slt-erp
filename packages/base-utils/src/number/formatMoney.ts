/**
 * 货币格式化工具函数
 */

import { isNil, isNaN } from 'lodash-es';
import { formatNumToThousands, retainNumberTwoDecimal } from './common';

export interface FormatMoneyOptions {
  /** 货币符号，默认为 ¥ */
  symbol?: string;
  /** 小数位数，默认为 2 */
  precision?: number;
  /** 是否显示千分位分隔符，默认为 true */
  thousands?: boolean;
  /** 是否显示货币符号，默认为 false */
  showSymbol?: boolean;
  /** 空值时的默认显示，默认为 '0.00' */
  defaultValue?: string;
}

/**
 * 格式化金额
 * @param value 金额数值
 * @param options 格式化选项
 * @returns 格式化后的金额字符串
 *
 * @example
 * formatMoney(1234.56) // '1,234.56'
 * formatMoney(1234.56, { showSymbol: true }) // '¥1,234.56'
 * formatMoney(1234.56, { symbol: '$', showSymbol: true }) // '$1,234.56'
 * formatMoney(1234.567, { precision: 4 }) // '1,234.5670'
 * formatMoney(1234.56, { thousands: false }) // '1234.56'
 * formatMoney(null) // '0.00'
 * formatMoney(undefined, { defaultValue: '-' }) // '-'
 */
export const formatMoney = (
  value: string | number | null | undefined,
  options: FormatMoneyOptions = {},
): string => {
  const {
    symbol = '¥',
    precision = 2,
    thousands = true,
    showSymbol = false,
    defaultValue = '0.00',
  } = options;

  // 处理空值
  if (isNil(value) || isNaN(Number(value))) {
    return defaultValue;
  }

  const numValue = Number(value);

  // 处理精度
  let formattedValue: string;
  if (precision === 2) {
    // 使用现有的两位小数处理函数
    formattedValue = retainNumberTwoDecimal(numValue).toFixed(2);
  } else {
    // 其他精度直接使用toFixed
    formattedValue = numValue.toFixed(precision);
  }

  // 处理千分位
  if (thousands) {
    formattedValue = formatNumToThousands(formattedValue);
  }

  // 添加货币符号
  if (showSymbol) {
    formattedValue = symbol + formattedValue;
  }

  return formattedValue;
};

/**
 * 简化的金额格式化函数，默认显示两位小数和千分位
 * @param value 金额数值
 * @returns 格式化后的金额字符串
 *
 * @example
 * formatSimpleMoney(1234.56) // '1,234.56'
 * formatSimpleMoney(null) // '0.00'
 */
export const formatSimpleMoney = (
  value: string | number | null | undefined,
): string => {
  return formatMoney(value);
};

/**
 * 带货币符号的金额格式化函数
 * @param value 金额数值
 * @param symbol 货币符号，默认为 ¥
 * @returns 格式化后的金额字符串
 *
 * @example
 * formatMoneyWithSymbol(1234.56) // '¥1,234.56'
 * formatMoneyWithSymbol(1234.56, '$') // '$1,234.56'
 */
export const formatMoneyWithSymbol = (
  value: string | number | null | undefined,
  symbol = '¥',
): string => {
  return formatMoney(value, { showSymbol: true, symbol });
};
