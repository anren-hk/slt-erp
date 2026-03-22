import { describe, expect, test } from '@jest/globals';
import { getValidatedValue } from '../src/fnUtils';

describe('判断传入值内容，返回有效值: getValidatedValue', () => {
  test('传入常规数据: 数字、字符串、数组、对象', () => {
    expect(getValidatedValue(123)).toBe(123);
    expect(getValidatedValue('123')).toBe('123');
    expect(getValidatedValue('')).toBe('-');
    expect(getValidatedValue([1, 2, 3])).toEqual([1, 2, 3]);
    expect(getValidatedValue({ a: 1 })).toEqual({ a: 1 });
  });

  test('传入边界值：0 max number', () => {
    expect(getValidatedValue(0)).toBe(0);
    expect(getValidatedValue(999999999000)).toBe(999999999000);
  });

  test('传入特殊字符：NaN、undefined、null', () => {
    expect(getValidatedValue(NaN)).toBe(0);
    expect(getValidatedValue(undefined)).toBe('-');
    expect(getValidatedValue(null)).toBe('-');
  });
});
