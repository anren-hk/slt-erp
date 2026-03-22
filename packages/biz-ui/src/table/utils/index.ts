import { type SortOrder } from '@slt/utils';
import type { CommonRecord } from '@slt/base-utils';
import type { SummaryColumnFields } from '../types';
import { cloneDeep } from 'lodash-es';

/**
 * 格式化排序参数
 */
export const formatTableSorter = (sorter: Record<string, SortOrder>) => {
  const sorterKeys = {
    descend: 'DESC',
    ascend: 'ASC',
  };

  return Object.fromEntries(
    Object.entries(sorter)
      .filter(([_, value]) => value !== null) // 过滤掉 null 的值
      .map(([key, value]) => [
        `${key}OrderBy`,
        sorterKeys[value as keyof typeof sorterKeys],
      ]), // 转换键和值
  );
};

/**
 * 统一给list接口数据增加rowIndex，根据当前页和pageSize计算
 * @param data 列表数据、当前页、每页条数
 * @returns pageData 添加了rowIndex之后的pageData
 */
export const addRowIndexForPageData = <T>(data: {
  pageData: T[];
  currentPage: number;
  pageSize: number;
}): T[] => {
  const { pageData = [], currentPage, pageSize } = data;

  if (currentPage < 0) {
    throw new Error('currentPage需要大于或等于0');
  }

  const startIndex = (currentPage - 1) * pageSize + 1;
  const newPageData = pageData.map((item, index) => ({
    ...item,
    rowIndex: startIndex + index,
  }));
  return newPageData;
};

/**
 * @Desc: 将对象中是labelInValue格式的属性转为value
 * @param {CommonRecord} data
 * @param {string} formatKeys
 */
export const getValueByLabelInValue = (
  data: CommonRecord,
  formatKeys: string[],
) => {
  const newData = cloneDeep(data);
  formatKeys.forEach((key) => {
    const value = newData[key];
    if (value) {
      if (!Array.isArray(value)) {
        newData[key] = value?.label ? value.value : value;
      } else {
        newData[key] = value.map((item) => (item.label ? item.value : item));
      }
    }
  });

  return newData;
};

/**
 * 清除对象中值的首尾制表符和空格
 */
export const queryDataTrim = (params: CommonRecord): CommonRecord => {
  const cleanedData = cloneDeep(params);
  for (const key in cleanedData) {
    if (typeof cleanedData[key] === 'string') {
      cleanedData[key] = cleanedData[key].trim();
    }
  }

  return cleanedData;
};

/** 生成指定位数的0.00格式的字符串 */
function generateZeroDecimal(digits?: number) {
  // 如果digits未定义或小于等于0，则返回'0'
  if (digits === undefined || digits <= 0) {
    return '0';
  }
  // 生成'0.'后跟相应数量的'0'
  return '0.' + '0'.repeat(digits);
}

export const getSummaryData = (
  data?: CommonRecord | string,
  summaryFields?: SummaryColumnFields[],
) => {
  if (!summaryFields?.length || !data) {
    return {};
  }

  const summaryData: CommonRecord = {};

  if (typeof data === 'string') {
    summaryFields.forEach((item) => {
      const { key, needDecimals } = item;
      summaryData[key] = data || generateZeroDecimal(needDecimals);
    });
    return summaryData;
  }

  summaryFields.forEach((item) => {
    const { key, needDecimals } = item;
    // 判断key是以total或Total开头
    if (key.startsWith('total') || key.startsWith('Total')) {
      const value = data[key];
      summaryData[key] =
        value && Number(value) !== 0
          ? value
          : generateZeroDecimal(needDecimals);
    } else {
      const newKey = 'total' + key.charAt(0).toUpperCase() + key.slice(1);
      const value = data[newKey];
      summaryData[key] =
        value && Number(value) !== 0
          ? value
          : generateZeroDecimal(needDecimals);
    }
  });
  return summaryData;
};
