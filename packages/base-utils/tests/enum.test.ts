import { describe, expect, test } from '@jest/globals';
import { enumTransformArray, enumTransformMap } from '../src/enum';

describe('枚举转数组: enumTransformArray', () => {
  enum DefaultDataEnum {
    '关闭',
    '开启',
  }
  enum DataEnum {
    '开启' = 1,
    '关闭' = 0,
  }
  test('默认', () => {
    expect(enumTransformArray(DefaultDataEnum)).toEqual([
      {
        label: '关闭',
        value: 0,
      },
      {
        label: '开启',
        value: 1,
      },
    ]);
  });
  test('枚举顺序值大小颠倒', () => {
    expect(enumTransformArray(DataEnum).reverse()).toEqual([
      {
        label: '开启',
        value: 1,
      },
      {
        label: '关闭',
        value: 0,
      },
    ]);
  });
  test('转换枚举生成的数组value变更为id', () => {
    expect(enumTransformArray(DataEnum, { value: 'id' })).toEqual([
      {
        label: '关闭',
        id: 0,
      },
      {
        label: '开启',
        id: 1,
      },
    ]);
  });
});

describe('枚举转Map对象: enumTransformMap', () => {
  enum CommonEnum {
    '开启' = 1,
    '关闭' = 2,
  }
  enum DefaultEnum {
    '关闭',
    '开启',
  }
  enum KeyStringEnum {
    '开启' = 'a',
    '关闭' = 'b',
  }

  test('常用枚举，指定枚举值', () => {
    expect(enumTransformMap(CommonEnum)).toEqual({
      1: '开启',
      2: '关闭',
    });
  });

  test('默认枚举', () => {
    expect(enumTransformMap(DefaultEnum)).toEqual({
      0: '关闭',
      1: '开启',
    });
  });

  test('指定枚举值，value为string类型', () => {
    expect(enumTransformMap(KeyStringEnum)).toEqual({
      a: '开启',
      b: '关闭',
    });
  });
});
