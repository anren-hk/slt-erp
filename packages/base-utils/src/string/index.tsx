import { cloneDeep, isNumber, isNaN, isInteger } from 'lodash-es';

/**
 * @description 处理url上search数据
 * 注意: useLocation().query会处理特殊字符
 */
export const getParamsFromUrl = <T,>(url: string): T => {
  const [paramStr] = url.split('?').reverse();
  const objArr = paramStr?.split('&');
  const obj = {} as Record<string, any>;
  objArr?.forEach((itm) => {
    const [key, value] = itm.split('=');
    // 避免无search时
    if (value && key) {
      obj[key] = value;
    }
  });
  return obj as T;
};

/**
 * @deprecated 方法名变更为getParamsFromUrl，此方法将在下个版本移除
 */
export const handleSplitURL = <T,>(url: string): T => {
  return getParamsFromUrl<T>(url);
};

/**
 * @description 字符串小数点移位
 * @param value 字符串值
 * @param dir left|right 移位方向
 * @param digit 小数点移动位数
 * @return 移位之后的值
 * @example
 * strPointShift('123', 'left', 2) --> 1.23
 * strPointShift('123', 'right', 2) --> 12300
 * strPointShift('-123', 'left', 2) --> -1.23
 * strPointShift('-123', 'right', 2) --> -12300
 * strPointShift('', 'right'|'left', 2) & strPointShift('0', 'right'|'left', 2) --> 0
 */
export const strPointShift = (
  value: string,
  dir: 'left' | 'right',
  digit: number,
): number => {
  // 判断传入字符串是否为数字字符串
  const errValue = !isNumber(Number(value)) || isNaN(Number(value));
  // 判断传入digit移动位数是否为正整数
  const errDigit = digit < 0 || !isInteger(digit);
  if (errValue || errDigit) {
    // 无效的字符串值或无效的移动位数值，直接返回0
    return 0;
  }

  const isPositiveNumber = value.indexOf('-') < 0; // 是否为正数
  let newValue = Math.abs(+value) + '';
  if (newValue.indexOf('.') === -1) {
    // newValue为整数
    const zeroStr = new Array(digit).fill('0').join('');
    newValue += `.${zeroStr}`;
  }

  const strs = newValue.split('');
  const addZeroNum = digit + 1; // 前后添加0的个数
  const zeros = new Array(addZeroNum).fill('0');
  strs.unshift(...zeros); // 数组前 添加 0
  strs.push(...zeros); // 数组后添加 0
  const pointIndex = strs.indexOf('.');

  const result: string[] = cloneDeep(strs);
  if (dir === 'left') {
    // 左移
    const newPointIndex = pointIndex - digit;
    result.splice(newPointIndex, 0, '.'); // 添加小数点
    result.splice(result.lastIndexOf('.'), 1); // 去掉原有的小数点
  } else {
    const newPointIndex = pointIndex + digit + 1;
    result.splice(newPointIndex, 0, '.'); // 添加小数点
    result.splice(result.indexOf('.'), 1); // 去掉原有的小数点
  }

  return Number((isPositiveNumber ? '' : '-') + result.join(''));
};
