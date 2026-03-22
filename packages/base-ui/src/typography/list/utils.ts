/** 所有英文字母数量 */
const allLowercaseLettersNumber = 26;
/** a 的 ASCII 码 */
const ASCII_a = 97;

/**
 * 用 number 表示的列表项索引转换为字母索引
 * @example 1 -> a, 2 -> b, 26 -> z, 27 -> aa, 28 -> ab
 */
export function numberToLetterIndex(num: number): string {
  let result = '';
  while (num > 0) {
    num--; // 调整数字以适应 0-25 范围
    result =
      String.fromCharCode(ASCII_a + (num % allLowercaseLettersNumber)) + result;
    num = Math.floor(num / allLowercaseLettersNumber);
  }
  return result;
}

/**
 * 用 number 表示的列表项索引转换为小写罗马数字
 * @example 1 输出: "i", 4 输出: "iv", 9 输出: "ix"
 */
export function numberToRomanLowercase(num: number): string {
  const romanNumerals: { value: number; symbol: string }[] = [
    { value: 1000, symbol: 'm' },
    { value: 900, symbol: 'cm' },
    { value: 500, symbol: 'd' },
    { value: 400, symbol: 'cd' },
    { value: 100, symbol: 'c' },
    { value: 90, symbol: 'xc' },
    { value: 50, symbol: 'l' },
    { value: 40, symbol: 'xl' },
    { value: 10, symbol: 'x' },
    { value: 9, symbol: 'ix' },
    { value: 5, symbol: 'v' },
    { value: 4, symbol: 'iv' },
    { value: 1, symbol: 'i' },
  ];

  let result = '';

  for (const { value, symbol } of romanNumerals) {
    while (num >= value) {
      result += symbol;
      num -= value;
    }
  }

  return result;
}
