import { describe, expect, test } from '@jest/globals';
import {
  convertFenToYuan,
  convertGToKg,
  convertHaoToYuan,
  convertKgToG,
  convertNumber,
  convertYuanToFen,
  convertYuanToHao,
  correctNumPrecision,
  formatBasePrice,
  formatNumToThousands,
  formatPrice,
  retainFixedDecimalPlaces,
  retainNumberFourDecimal,
  retainNumberTwoDecimal,
  formatShowPriceYuan,
  formatShowWeight,
} from '../src/number';

describe('金额转换函数 元 --> 分: convertYuanToFen', () => {
  test('常规数据', () => {
    expect(convertYuanToFen(1)).toBe(100);
    expect(convertYuanToFen(2.2)).toBe(220);
    expect(convertYuanToFen(100)).toBe(10000);
  });

  test('边界值: 0', () => {
    expect(convertYuanToFen(undefined)).toBe(0);
    expect(convertYuanToFen(0)).toBe(0);
    expect(convertYuanToFen(999999999)).toBe(99999999900);
  });

  test(' 传入特殊字符', () => {
    expect(convertYuanToFen('aaa')).toBe(0);
  });
});

describe('金额转换函数 毫 --> 元: convertHaoToYuan', () => {
  test('常规数据', () => {
    expect(convertHaoToYuan(100000)).toBe(10);
    expect(convertHaoToYuan(10000)).toBe(1);
  });

  test('边界值: 0 undefined max number', () => {
    expect(convertHaoToYuan(0)).toBe(0);
    expect(convertHaoToYuan(undefined)).toBe(0);
    expect(convertHaoToYuan(9999999990000)).toBe(999999999);
  });

  test(' 传入特殊字符', () => {
    expect(convertHaoToYuan('aaa')).toBe(0);
  });
});

describe('金额转换函数 元 --> 毫: convertYuanToHao', () => {
  test('常规数据', () => {
    expect(convertYuanToHao(1)).toBe(10000);
    expect(convertYuanToHao(0.0001)).toBe(1);
  });

  test('边界值: 0 undefined max number', () => {
    expect(convertYuanToHao(0)).toBe(0);
    expect(convertYuanToHao(undefined)).toBe(0);
    expect(convertYuanToHao(9999999990000)).toBe(99999999900000000);
  });

  test('传入NaN 或 非纯数字内容的字符', () => {
    expect(convertYuanToHao(NaN)).toBe(0);
    expect(convertYuanToHao('aaa')).toBe(0);
  });
});

describe('金额转换函数 分 --> 元: convertFenToYuan', () => {
  test('常规数据', () => {
    expect(convertFenToYuan(100)).toBe('1.00');
    expect(convertFenToYuan(110)).toBe('1.10');
    expect(convertFenToYuan(1)).toBe('0.01');
    expect(convertFenToYuan(100, true)).toBe(1);
    expect(convertFenToYuan(110, true)).toBe(1.1);
    expect(convertFenToYuan(1, true)).toBe(0.01);
  });

  test('分 => 元, 边界值: 0 undefined max number', () => {
    expect(convertFenToYuan(0)).toBe('0.00');
    expect(convertFenToYuan(undefined)).toBe('0.00');
    expect(convertFenToYuan(99999999900)).toBe('999999999.00');
    expect(convertFenToYuan(0, true)).toBe(0);
    expect(convertFenToYuan(undefined, true)).toBe(0);
    expect(convertFenToYuan(99999999900, true)).toBe(999999999);
  });

  test(' 分 => 元，传入特殊字符', () => {
    expect(convertFenToYuan('aaa')).toBe('0.00');
    expect(convertFenToYuan('aaa', true)).toBe(0);
  });

  test('常规数据', () => {
    expect(convertFenToYuan(100)).toBe('1.00');
    expect(convertFenToYuan(100000)).toBe('1000.00');
  });

  test('边界值: 0', () => {
    expect(convertFenToYuan(undefined)).toBe('0.00');
    expect(convertFenToYuan(0)).toBe('0.00');
  });

  test('返回为数字类型', () => {
    expect(convertFenToYuan(100, true)).toBe(1);
  });

  test('传入特殊字符', () => {
    expect(convertFenToYuan('aaa')).toBe('0.00');
  });
});

describe('数值计算精度问题: correctNumPrecision', () => {
  test('两数相乘，含小数', () => {
    expect(correctNumPrecision(9999999.99 * 2)).toBe(19999999.98);
  });

  test('两小数相加', () => {
    expect(correctNumPrecision(0.1 + 0.2)).toBe(0.3);
  });
});

describe('重量转换函数,千克 => 克,: convertKgToG', () => {
  test('正常1千克 -> 1000克', () => {
    expect(convertKgToG(1)).toBe(1000);
    expect(convertKgToG(1000)).toBe(1000000);
  });

  test('边界值: 0 undefined max number', () => {
    expect(convertKgToG(0)).toBe(0);
    expect(convertKgToG(undefined)).toBe(0);
    expect(convertKgToG(999999999)).toBe(999999999000);
  });
});

describe('重量转换函数，克 => 千克: convertGToKg', () => {
  test('10000克 -- > 10 千克', () => {
    expect(convertGToKg(10000)).toBe(10);
  });

  test('边界值: 0 undefined max number', () => {
    expect(convertGToKg(0)).toBe(0);
    expect(convertGToKg(undefined)).toBe(0);
    expect(convertGToKg(999999999000)).toBe(999999999);
  });

  test('传入特殊字符）', () => {
    expect(convertGToKg('aaa')).toBe(0);
  });

  test('常规数据', () => {
    expect(convertGToKg(1000)).toBe(1);
    expect(convertGToKg(100000)).toBe(100);
  });

  test('四舍五入', () => {
    expect(convertGToKg(100069999)).toBe(100069.999);
  });
});

describe('四舍五入处理任意位精度数值: retainFixedDecimalPlaces', () => {
  test('正常数值', () => {
    expect(retainFixedDecimalPlaces(1.23456, 1)).toBe(1.2);
    expect(retainFixedDecimalPlaces(1.23451, 2)).toBe(1.23);
    expect(retainFixedDecimalPlaces(1.23401, 3)).toBe(1.234);
    expect(retainFixedDecimalPlaces(0.23406, 4)).toBe(0.2341);
  });

  test('边界值：0 max number', () => {
    expect(retainFixedDecimalPlaces(0)).toBe(0);
    expect(retainFixedDecimalPlaces(999999999000)).toBe(999999999000);
  });

  test('特殊值：NaN', () => {
    expect(retainFixedDecimalPlaces(NaN)).toBe(NaN);
  });
});

describe('四舍五入处理四位精度数值: retainNumberFourDecimal', () => {
  test('正常数值', () => {
    expect(retainNumberFourDecimal(1.23456)).toBe(1.2346);
    expect(retainNumberFourDecimal(1.23451)).toBe(1.2345);
    expect(retainNumberFourDecimal(1.23401)).toBe(1.234);
    expect(retainNumberFourDecimal(0.23406)).toBe(0.2341);
  });

  test('边界值：0 max number', () => {
    expect(retainNumberFourDecimal(0)).toBe(0);
    expect(retainNumberFourDecimal(999999999000)).toBe(999999999000);
  });

  test('特殊值：NaN', () => {
    expect(retainNumberFourDecimal(NaN)).toBe(NaN);
  });
});

describe('四舍五入处理两位位精度数值: retainNumberTwoDecimal', () => {
  test('正常数值', () => {
    expect(retainNumberTwoDecimal(1.204)).toBe(1.2);
    expect(retainNumberTwoDecimal(1.205)).toBe(1.21);
    expect(retainNumberTwoDecimal(1.234)).toBe(1.23);
    expect(retainNumberTwoDecimal(0.235)).toBe(0.24);
  });

  test('边界值：0 max number', () => {
    expect(retainNumberTwoDecimal(0)).toBe(0);
    expect(retainNumberTwoDecimal(999999999000)).toBe(999999999000);
  });

  test('特殊值：NaN', () => {
    expect(retainNumberTwoDecimal(NaN)).toBe(NaN);
  });
});

describe('数值转换: convertNumber', () => {
  test('正常数值', () => {
    expect(convertNumber(123, 'plus')).toBe(12300);
    expect(convertNumber(123, 'minus')).toBe(1.23);
    expect(convertNumber(123, 'plus', 1000)).toBe(123000);
    expect(convertNumber(123, 'minus', 1000)).toBe(0.123);
  });

  test('边界值：0 max number', () => {
    expect(convertNumber(0, 'plus')).toBe(0);
    expect(convertNumber(999999999000, 'plus')).toBe(99999999900000);
  });

  test('特殊值：NaN undefined', () => {
    expect(convertNumber(NaN, 'plus')).toBe(0);
    expect(convertNumber(NaN, 'minus')).toBe(0);
    expect(convertNumber(undefined, 'plus', 10)).toBe(0);
    expect(convertNumber(undefined, 'minus', 10)).toBe(0);
  });
});

describe('处理数字千分位: convertNumber', () => {
  test('正常数值', () => {
    expect(formatNumToThousands(123456)).toBe('123,456');
    expect(formatNumToThousands(0.123456)).toBe('0.123,456');
    expect(formatNumToThousands('-123456.123456')).toBe('-123,456.123,456');
  });

  test('边界值：0 max number', () => {
    expect(formatNumToThousands(0)).toBe('0');
    expect(formatNumToThousands(999999999000)).toBe('999,999,999,000');
  });

  test('特殊值：NaN', () => {
    expect(formatNumToThousands(NaN)).toBe('0');
  });

  test('非纯数字内容的字符串：123asd、undefined', () => {
    expect(formatNumToThousands('undefined')).toBe('0');
    expect(formatNumToThousands('123asd&*')).toBe('0');
  });
});

describe('处理金额(元)格式或-: formatBasePrice', () => {
  test('正常数值', () => {
    expect(formatBasePrice(123)).toBe(1.23);
    expect(formatBasePrice('123', 100)).toBe(1.23);
    expect(formatBasePrice('123', 123)).toBe(1.23);
    expect(formatBasePrice(123, 10)).toBe(12.3);
  });

  test('边界值：0 max number', () => {
    expect(formatBasePrice(0)).toBe('0.00');
    expect(formatBasePrice(999999999000)).toBe(9999999990);
  });

  test('特殊值：NaN', () => {
    expect(formatBasePrice(NaN)).toBe('0.00');
  });

  test('非纯数字内容的字符串：abc、-、空字符串', () => {
    expect(formatBasePrice('abc')).toBe('0.00');
    expect(formatBasePrice('-')).toBe('-');
    expect(formatBasePrice('')).toBe('0.00');
  });
});

describe('金额格式化, 四舍五入, 保留两位小数: formatPrice', () => {
  test('正常数值', () => {
    expect(formatPrice(123)).toBe('1.23');
    expect(formatPrice('123', 100)).toBe('1.23');
    expect(formatPrice('123', 123)).toBe('1.23');
  });

  test('边界值：0 max number', () => {
    expect(formatPrice(0)).toBe('0.00');
    expect(formatPrice(999999999000)).toBe('9999999990.00');
  });

  test('特殊值：NaN、undefined', () => {
    expect(formatPrice(NaN)).toBe('0.00');
    expect(formatPrice()).toBe('-');
  });

  test('非纯数字内容的字符串：abc、-、空字符串', () => {
    expect(formatPrice('abc')).toBe('0.00');
    expect(formatPrice('-')).toBe('-');
    expect(formatPrice('')).toBe('-');
  });
});

describe('金额转换并添加金额符号函数 分 --> 元: formatShowPriceYuan', () => {
  test('常规数据 + 默认配置', () => {
    expect(formatShowPriceYuan(123)).toBe('1.23');
    expect(formatShowPriceYuan(120)).toBe('1.20');
    expect(formatShowPriceYuan(100)).toBe('1.00');
    expect(formatShowPriceYuan(1)).toBe('0.01');
  });

  test('常规数据 + 仅显示前缀[￥]', () => {
    expect(formatShowPriceYuan(1, { showPrefix: true })).toBe('￥0.01');
  });

  test('常规数据 + 仅显示后缀[元]', () => {
    expect(formatShowPriceYuan(1, { showSuffix: true })).toBe('0.01元');
  });

  test('常规数据 + 前后缀均显示', () => {
    expect(formatShowPriceYuan(1, { showPrefix: true, showSuffix: true })).toBe(
      '￥0.01元',
    );
  });

  test('传入undefined、边界值0、max number、非数字字符 + 默认配置', () => {
    expect(formatShowPriceYuan(undefined)).toBe('0.00');
    expect(formatShowPriceYuan(0)).toBe('0.00');
    expect(formatShowPriceYuan(999999999000)).toBe('9999999990.00');
    expect(formatShowPriceYuan('aaa$')).toBe('0.00');
  });

  test('传入undefined、NaN、边界值0、max number、非数字字符串 + 配置金额符号显示', () => {
    expect(formatShowPriceYuan(undefined, {})).toBe('0.00');
    expect(
      formatShowPriceYuan(NaN, {
        showSuffix: false,
      }),
    ).toBe('0.00');
    expect(
      formatShowPriceYuan(0, { showPrefix: true, showSuffix: false }),
    ).toBe('￥0.00');
    expect(
      formatShowPriceYuan(999999999000, {
        showPrefix: false,
        showSuffix: true,
      }),
    ).toBe('9999999990.00元');
    expect(
      formatShowPriceYuan('aaa$', {
        showPrefix: true,
        showSuffix: true,
      }),
    ).toBe('￥0.00元');
  });
});

describe('重量格式化, 克转千克保留两位小数, 可配置展示后缀符号: formatShowWeight', () => {
  test('正常数值：1000克 --> 1千克，默认无后缀', () => {
    expect(formatShowWeight(1000)).toBe('1.00');
  });

  test('边界值：1、0、max number + 默认无后缀', () => {
    expect(formatShowWeight(1)).toBe('0.00');
    expect(formatShowWeight(0)).toBe('0.00');
    expect(formatShowWeight(999999999000)).toBe('999999999.00');
  });

  test('特殊值：NaN、undefined + 默认后缀', () => {
    expect(formatShowWeight(NaN, true)).toBe('0.00(kg)');
    expect(formatShowWeight(undefined, true)).toBe('0.00(kg)');
  });

  test('非纯数字内容的字符串：abc、-、空字符串 + 自定义后缀单位', () => {
    expect(formatShowWeight('abc', 'Kg')).toBe('0.00Kg');
    expect(formatShowWeight('-', 'KG')).toBe('0.00KG');
    expect(formatShowWeight('', 'kG')).toBe('0.00kG');
  });
});
