import { defaultDateFormat } from '@slt/base-utils';
import type { CommonDateType, SystemTagCommonVO } from '@slt/services';
import { PLACEHOLDER } from '@slt/utils';
import dayjs from 'dayjs';

/**
 * @Desc: 将时间范围转为字符串
 * @return {string} xx - xx
 * @param {string[]} timeRange
 */
export const formatTimeRange = (timeRange: CommonDateType[]) => {
  if (!timeRange) {
    return '';
  }

  const [startTime, endTime] = timeRange;
  const newStartTime = startTime
    ? dayjs(startTime).format(defaultDateFormat.day)
    : PLACEHOLDER;
  const newEndTime = endTime
    ? dayjs(endTime).format(defaultDateFormat.day)
    : PLACEHOLDER;
  const newTime = `${newStartTime} - ${newEndTime}`;
  return newTime;
};

/**
 * @Desc: 去除字符串中的所有不可见字符
 * @return {*}
 * @param {string} str
 */
export const removeInvisibleCharacters = (str: string) => {
  // 使用正则表达式匹配常见的不可见字符，并将它们替换为空字符串
  return str.replace(/[\n\t\r\v\f\b\0\u200B\u00A0]/g, '');
};

/** 格式化对账标签响应数据 */
export const formatStatementTags = (data?: SystemTagCommonVO) => {
  const { systemTags = [], customTags = [] } = data || {};
  return [...systemTags, ...customTags];
};
