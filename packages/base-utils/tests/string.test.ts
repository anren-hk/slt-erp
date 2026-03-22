import { describe, expect, test } from '@jest/globals';
import { getParamsFromUrl, strPointShift } from '../src/string';

describe('url参数分割: getParamsFromUrl', () => {
  const url =
    'https://www.baidu.com?currentPage=1&ruleCode=111&ruleName=222&status=1';
  const encodeStr =
    '%E6%88%91%E6%98%AF%E4%B8%AA%E4%B8%AD%E6%96%87%E5%8F%82%E6%95%B0';
  const encodeUrl = `https://www.sojson.com/encodeurl.html?name=${encodeStr}`;
  const emptyDataUrl = 'https://www.sojson.com/encodeurl.html?name=';

  test('正常数据', () => {
    expect(getParamsFromUrl(url)).toEqual({
      currentPage: '1',
      ruleCode: '111',
      ruleName: '222',
      status: '1',
    });
  });
  test('encodeURI()函数编码后的数据', () => {
    expect(getParamsFromUrl(encodeUrl)).toEqual({
      name: encodeStr,
    });
  });
  test('空value数据', () => {
    expect(Object.keys(getParamsFromUrl(emptyDataUrl)).length).toBe(0);
  });
});

describe('字符串小数点移位: strPointShift', () => {
  test('正常数据：value正整数，小数点左移两位', () => {
    expect(strPointShift('123', 'left', 2)).toBe(1.23);
  });
  test('正常数据：value正整数，小数点右移两位', () => {
    expect(strPointShift('123', 'right', 2)).toBe(12300);
  });
  test('正常数据：value负小数，小数点左移两位', () => {
    expect(strPointShift('-12.3', 'left', 2)).toBe(-0.123);
  });
  test('正常数据：value负小数，小数点右移两位', () => {
    expect(strPointShift('-12.3', 'right', 2)).toBe(-1230);
  });
  test('value数据为0', () => {
    expect(strPointShift('0', 'left', 2)).toBe(0);
  });
  test('空value数据', () => {
    expect(strPointShift('', 'left', 2)).toBe(0);
  });
  test('非纯数字的value数据：字母、undefined、null、NaN', () => {
    expect(strPointShift('abc', 'left', 2)).toBe(0);
  });
  test('digit移动位数为小数', () => {
    expect(strPointShift('123', 'left', 2.3)).toBe(0);
  });
  test('digit移动位数为负数', () => {
    expect(strPointShift('123', 'left', -2)).toBe(0);
  });
});
