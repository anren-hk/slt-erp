import type { UploadFile } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import dayjs from 'dayjs';
import { isEqual } from 'lodash-es';

/**
 * @Desc: 判断一个对象是否是另一个对象的子集
 * @return {*}
 * @param {*} target 父集
 * @param {*} source 子集
 */
export const isSubset = (target: CommonRecord, source: CommonRecord) => {
  const relevantProps = Object.keys(source);

  return relevantProps.every(
    (key) =>
      Object.prototype.hasOwnProperty.call(target, key) &&
      isEqual(target[key], source[key]),
  );
};

/**
 * @Desc: 将对象中的某些属性转为文件上传需要的格式
 * @throws {Error} 注意：只针对单文件，多文件没处理
 * @param {string[]} keys 需要转为文件上传需要的格式的某些属性
 */
export const transformFileUploadData = (data: CommonRecord, keys: string[]) => {
  const result = { ...data };
  keys.forEach((key) => {
    const value = result[key];
    if (value) {
      result[key] = [
        {
          name: key,
          status: 'done',
          url: value,
          uid: value,
        },
      ] as UploadFile[];
    } else {
      result[key] = [] as UploadFile[];
    }
  });
  return result;
};

/**
 * @Desc: 将对象中的属性值为时间格式的属性转为时间字符串
 * @param {string[]} keys 属性值为时间戳的属性
 * @param {string} formatString 时间格式，默认为'YYYY-MM-DD HH:mm:ss'
 * @return {object} 格式化后的对象
 */
export const transformDateToDateString = (
  data: CommonRecord,
  keys: string[],
  formatString = 'YYYY-MM-DD HH:mm:ss',
) => {
  const result = { ...data };
  keys.forEach((key) => {
    const value = result[key];
    if (value && typeof value !== 'string') {
      result[key] = dayjs(value).format(formatString);
    }
  });
  return result;
};

/**
 * @Desc: 将对象中的属性值为时间字符串的属性转为时间控件所需的时间格式
 * @param {string[]} keys 属性值为时间戳的属性
 * @return {object} 格式化后的对象
 */
export const transformDateStringToDate = (
  data: CommonRecord,
  keys: string[],
) => {
  const result = { ...data };
  keys.forEach((key) => {
    const value = result[key];
    if (value && typeof value === 'string') {
      result[key] = dayjs(value);
    }
  });
  return result;
};

/**
 * @Desc: 将对象中是文件上传格式的某些属性转为url
 * @throws {Error} 注意：只针对单文件，多文件没处理
 * @param {string[]} keys 是文件上传格式的某些属性
 */
export const transformFileUploadDataToUrl = (
  data: CommonRecord,
  keys: string[],
) => {
  const result = { ...data };
  keys.forEach((key) => {
    const value = result[key] as UploadFile[];
    if (value) {
      result[key] = value[0]?.url ?? '';
    }
  });
  return result;
};

/**
 * @Desc: 去除对象中值为undefined和null的属性
 * @return {*} 返回不含值为undefined和null的属性的对象
 * @param {CommonRecord} obj
 */
export const removeUndefinedProperties = (obj: CommonRecord) => {
  return Object.fromEntries(
    Object.entries(obj).filter(
      ([_, value]) => value !== undefined && value !== null,
    ),
  );
};

/**
 * @Desc: 去除对象中值为undefined、null和空字符串的属性
 * @return {*} 返回不含值为undefined、null和空字符串的属性的对象
 * @param {CommonRecord} obj
 */
export const removeEmptyProperties = (obj: CommonRecord) => {
  return Object.fromEntries(
    Object.entries(obj).filter(
      ([_, value]) => value !== undefined && value !== null && value !== '',
    ),
  );
};
