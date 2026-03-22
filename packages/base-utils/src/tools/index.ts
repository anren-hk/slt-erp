/**
 * 判断是否为空值
 * @description 以下情况都视为空值：
 * - null
 * - undefined
 * - 空字符串 ''
 * - 纯空格字符串 '   '
 * - NaN
 * - 空数组 []（可选，通过 options.includeEmptyArray 控制）
 * - 空对象 {}（可选，通过 options.includeEmptyObject 控制）
 *
 * @param val - 要检查的值
 * @param options - 配置选项
 * @returns 是否为空值
 *
 * @example
 * isEmptyValue(null)           // true
 * isEmptyValue(undefined)      // true
 * isEmptyValue('')             // true
 * isEmptyValue('   ')          // true
 * isEmptyValue(NaN)            // true
 * isEmptyValue(0)              // false（0 不是空值）
 * isEmptyValue(false)          // false（false 不是空值）
 * isEmptyValue([])             // false（默认空数组不算空值）
 * isEmptyValue([], { includeEmptyArray: true })  // true
 */
export const isEmptyValue = (
  val: unknown,
  options?: {
    /** 是否将空数组视为空值，默认 false */
    includeEmptyArray?: boolean;
    /** 是否将空对象视为空值，默认 false */
    includeEmptyObject?: boolean;
  },
): boolean => {
  const { includeEmptyArray = false, includeEmptyObject = false } =
    options ?? {};

  // null 或 undefined
  if (val === null || val === undefined) return true;

  // 字符串：空字符串或纯空格
  if (typeof val === 'string') {
    return val.trim() === '';
  }

  // 数字：NaN
  if (typeof val === 'number') {
    return Number.isNaN(val);
  }

  // 数组：空数组（可选）
  if (includeEmptyArray && Array.isArray(val)) {
    return val.length === 0;
  }

  // 对象：空对象（可选）
  if (includeEmptyObject && typeof val === 'object' && !Array.isArray(val)) {
    return Object.keys(val).length === 0;
  }

  return false;
};

/**
 * 判断是否有有效值（isEmptyValue 的反向）
 * @param val - 要检查的值
 * @param options - 同 isEmptyValue 的 options
 * @returns 是否有有效值
 *
 * @example
 * hasValue('hello')  // true
 * hasValue(0)        // true
 * hasValue(null)     // false
 * hasValue('')       // false
 */
export const hasValue = (
  val: unknown,
  options?: Parameters<typeof isEmptyValue>[1],
): boolean => {
  return !isEmptyValue(val, options);
};
