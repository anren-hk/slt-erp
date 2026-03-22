import { retainNumberTwoDecimal, symbols } from '@slt/base-utils';
import { isNil } from 'lodash-es';
import { NO_GLOBAL_COST_AUTH_TEXT } from './constants/auth';
import { PLACEHOLDER } from './constants/values';

/**
 * 格式化价格，去掉末尾的'0'
 */
export const clearSuffixZero = (price: string | undefined): string => {
  if (isNil(price)) {
    return PLACEHOLDER;
  }

  return String(Number(price));
};

/**
 * 格式化展示价格
 * - 若传入maxPrice时，price视为`minPrice`
 */
export const formatShowPrice = (p: {
  price: string | undefined;
  maxPrice?: string;
  clearZero?: boolean;
}): string => {
  const { price, maxPrice, clearZero = false } = p;

  if (price === NO_GLOBAL_COST_AUTH_TEXT) {
    return NO_GLOBAL_COST_AUTH_TEXT;
  }

  if (!price || Number(price) === -2) {
    return PLACEHOLDER;
  }

  if (Number(price) === -1) {
    return '合作后查看';
  }

  const min = clearZero ? clearSuffixZero(price) : price;

  return !isNil(maxPrice) && Number(price) !== Number(maxPrice)
    ? `${symbols.yuan}${min} 起`
    : `${symbols.yuan}${min}`;
};

/**
 * 单据金额格式化，保留两位小数
 */
export const formatBillAmount = (value?: number) => {
  return retainNumberTwoDecimal((value ?? 0) * 100) / 100;
};
