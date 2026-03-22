import { describe, expect, test } from '@jest/globals';
import {
  cleanValues,
  getValueByNestKey,
  isEmptyStrings,
  isPlainObject,
  judgeFormHasQueryValues,
  objectTransformArray,
  parseJSON,
} from '../src/object';

describe('对象取值: getValueByNestKey', () => {
  const data = { a: { b: { c: { d: 1 } } } };
  test('一层层级', () => {
    expect(getValueByNestKey(data, 'a')).toEqual({ b: { c: { d: 1 } } });
  });
  test('多层层级', () => {
    expect(getValueByNestKey(data, 'a.b.c')).toEqual({ d: 1 });
  });
  test('最末层', () => {
    expect(getValueByNestKey(data, 'a.b.c.d')).toBe(1);
  });
  test('超过最末层', () => {
    expect(Object.keys(getValueByNestKey(data, 'a.b.c.d.e')).length).toBe(0);
  });
  test('未在层级中', () => {
    expect(Object.keys(getValueByNestKey(data, 'b')).length).toBe(0);
  });
});

describe('key为数字的对象转数组: objectTransformArray', () => {
  const data = { 1: 'xxx' };
  test('默认', () => {
    expect(objectTransformArray(data)).toEqual([
      {
        label: 'xxx',
        value: '1',
      },
    ]);
  });
  test('value转换成id', () => {
    expect(
      objectTransformArray(data, {
        value: 'id',
      }),
    ).toEqual([
      {
        label: 'xxx',
        id: '1',
      },
    ]);
  });
  test('空对象', () => {
    expect(objectTransformArray({}).length).toBe(0);
  });
});

describe('测试解析JSON函数: parseJSON', () => {
  test('正常解析object', () => {
    expect(parseJSON(JSON.stringify({ a: 1 }), 'object')).toEqual({ a: 1 });
  });
  test('解析异常object，type传object', () => {
    expect(parseJSON('a', 'object')).toEqual({});
  });
  test('正常解析array', () => {
    expect(parseJSON(JSON.stringify([1, 2]), 'array')).toEqual([1, 2]);
  });
  test('解析异常array，type传array', () => {
    expect(parseJSON('a', 'array')).toEqual([]);
  });
  test('解析异常json字符串，type不传', () => {
    expect(parseJSON('a')).toEqual(null);
  });
  test('解析异常json字符串，str为null，type不传', () => {
    expect(parseJSON(null)).toEqual(null);
  });
  test('解析异常json字符串，str为null，type为array', () => {
    expect(parseJSON(null, 'array')).toEqual([]);
  });
  test('解析异常json字符串，str为null，type为object', () => {
    expect(parseJSON(null, 'object')).toEqual({});
  });
  test('解析异常json字符串，str为undefined，type不传', () => {
    expect(parseJSON(undefined)).toEqual(null);
  });
  test('解析异常json字符串，str为undefined，type为object', () => {
    expect(parseJSON(undefined, 'object')).toEqual({});
  });
  test('解析异常json字符串，str为undefined，type为array', () => {
    expect(parseJSON(undefined, 'array')).toEqual([]);
  });
});

describe('测试传入value是否是空字符串: isEmptyStrings:', () => {
  test('空字符串:', () => {
    expect(isEmptyStrings('')).toEqual(true);
  });
  test('非空字符串:', () => {
    expect(isEmptyStrings('hello')).toEqual(false);
  });
  test('null和undefined:', () => {
    expect(isEmptyStrings(null)).toEqual(false);
    expect(isEmptyStrings(undefined)).toEqual(false);
  });
  test('引用数据类型对象和数组以及方法:', () => {
    expect(isEmptyStrings([])).toEqual(false);
    expect(isEmptyStrings({})).toEqual(false);
    expect(isEmptyStrings(function () {})).toEqual(false);
  });
  test('数字类型:', () => {
    expect(isEmptyStrings(1)).toEqual(false);
    expect(isEmptyStrings(0)).toEqual(false);
  });
  test('布尔类型:', () => {
    expect(isEmptyStrings(true)).toEqual(false);
    expect(isEmptyStrings(false)).toEqual(false);
  });
});

describe('判断是否是object类型: isPlainObject:', () => {
  test('当传入一个引用数据类型，应返回 true', () => {
    expect(isPlainObject({})).toBe(true);
  });
  test('当传入一个普通对象时，应返回 true', () => {
    expect(isPlainObject({ name: 'John', age: 25 })).toBe(true);
  });
  test('当传入一个函数时，应返回 false', () => {
    expect(isPlainObject(() => {})).toBe(false);
  });
  test('当传入一个数组时，应返回 false', () => {
    expect(isPlainObject([])).toBe(false);
  });
  test('当传入一个字符串时，应返回 false', () => {
    expect(isPlainObject('hello')).toBe(false);
  });
  test('当传入一个数字时，应返回 false', () => {
    expect(isPlainObject(123)).toBe(false);
  });
  test('当传入一个布尔值时，应返回 false', () => {
    expect(isPlainObject(true)).toBe(false);
  });
  test('当传入 null 时，应返回 false', () => {
    expect(isPlainObject(null)).toBe(false);
  });
  test('当传入 undefined 时，应返回 false', () => {
    expect(isPlainObject(undefined)).toBe(false);
  });
});

describe('过滤掉对象中的无效值(空字符串、null、undefined);cleanValues:', () => {
  test('当传入一个包含无效值的对象时，应过滤掉空字符串、null 和 undefined', () => {
    const values = {
      a: '',
      b: null,
      c: undefined,
      d: 0,
      e: 111,
      f: {},
      g: [],
    };
    const result = cleanValues(values);
    expect(result).toEqual({ d: 0, e: 111, f: {}, g: [] });
  });

  test('当传入一个不包含无效值的对象时，应返回原始对象', () => {
    const values = { a: 'Hello', b: 123, c: [1, 2, 3], d: { name: 'John' } };
    const result = cleanValues(values);
    expect(result).toEqual(values);
  });

  test('当传入一个空对象时，应返回空对象', () => {
    const values = {};
    const result = cleanValues(values);
    expect(result).toEqual({});
  });

  test('当传入一个只包含无效值的对象时，应返回空对象', () => {
    const values = { a: '', b: null, c: undefined };
    const result = cleanValues(values);
    expect(result).toEqual({});
  });
});

describe('判断当前表单是否进行了查询 : judgeFormHasQueryValues :', () => {
  test('当传入的表单字段值中包含有效的查询条件时，应返回 true', () => {
    const values = {
      a: 'search',
      b: null,
      c: undefined,
      d: '',
      e: [1, 2, 3],
      f: {},
    };
    const result = judgeFormHasQueryValues(values);
    expect(result).toBe(true);
  });

  test('当传入的表单字段值中只包含空数组时，应返回 false', () => {
    const values = { a: [], b: [], c: [] };
    const result = judgeFormHasQueryValues(values);
    expect(result).toBe(false);
  });

  test('当传入的表单字段值中只包含空对象时，应返回 false', () => {
    const values = { a: {}, b: {}, c: {} };
    const result = judgeFormHasQueryValues(values);
    expect(result).toBe(false);
  });

  test('当传入的表单字段值中只包含无效值时，应返回 false', () => {
    const values = { a: null, b: undefined, c: '', d: {}, e: [] };
    const result = judgeFormHasQueryValues(values);
    expect(result).toBe(false);
  });

  test('当传入的表单字段值为空对象时，应返回 false', () => {
    const values = {};
    const result = judgeFormHasQueryValues(values);
    expect(result).toBe(false);
  });
});
