import { formatDateAndTime } from '@slt/base-utils';
export const awaitTime = async (time = 500) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(true);
    }, time);
  });
};

/**格式化查询项传参 */
export const onFormatParamsCommon = (key: string, value: string | string[]) => {
  return {
    [key]: value ? value : undefined,
  };
};

/**格式化日期查询项传参 */
export const onFormatTimeRange = (key: string, time: Date[]) => {
  const [start, end] = time;
  return {
    [`${key}Start`]: start ? formatDateAndTime(start) : undefined,
    [`${key}End`]: end ? formatDateAndTime(end) : undefined,
  };
};
