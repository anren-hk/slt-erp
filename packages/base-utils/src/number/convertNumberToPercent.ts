export const percentConvertNumber = 100;

/**
 * - 将小数转换为百分数字符串
 * @param num 需要转换的小数
 * @param toFixedNum 百分数保留几位小数,默认不要小数
 * @example input (0.14, 2) => '14.00%'
 * @example input (0.14) => '14%'
 */
export const convertNumberToPercent = (num: number, toFixedNum?: number) => {
  return `${(num * percentConvertNumber).toFixed(toFixedNum ?? 0)}%`;
};
