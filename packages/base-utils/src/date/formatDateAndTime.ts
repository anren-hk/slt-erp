import type { Dayjs } from 'dayjs';
import dayjs from 'dayjs';
import type {
  AdjustTimeOptType,
  DateParamType,
  FormatType,
  IntervalSymbolType,
} from './type';

/**
 * @name 日期时间格式处理
 * @param date 必传参数 时间
 * @param type 可选参数 需要转换成的格式 'YMDHms' | 'YMDStart' | 'YMDEnd' | 'YMDHm' | 'YMD' | 'MD' | 'Hms' | 'Hm'
 * @param style 可选参数 年月日间隔符号 '-' | '.' | '/'
 * @returns 返回处理好格式的时间字符串
 * @example
 * formatDateAndTime(1677752244616) --> '2023-03-02 18:18:24'
 * formatDateAndTime(1677752244616, 'YMDHms') --> '2023-03-02 18:18:24'
 * formatDateAndTime(1677752244616, 'YMDStart') --> '2023-03-02 00:00:00'
 * formatDateAndTime(1677752244616, 'YMDEnd') --> '2023-03-02 23:59:59'
 * formatDateAndTime(1677752244616, 'YMDHm', '.') --> '2023.03.02 18:18'
 * formatDateAndTime(1677752244616, 'YMD', '/') --> '2023/03/02'
 * formatDateAndTime(1677752244616, 'MD') --> '03-02'
 * formatDateAndTime(1677752244616, 'Hms') --> '18:18:24'
 * formatDateAndTime(1677752244616, 'Hm') --> '18:18'
 */
export function formatDateAndTime(
  date: DateParamType | Dayjs,
  type?: FormatType,
  style?: IntervalSymbolType,
): string {
  if (!date) {
    return '-';
  }

  function getMomentFormat(dateFormat: string, style?: string) {
    return style && ['/', '.'].includes(style)
      ? dateFormat.replaceAll('-', style)
      : dateFormat;
  }

  switch (type) {
    case 'YMDHms': {
      const YMDHms = getMomentFormat('YYYY-MM-DD', style) + ' HH:mm:ss';
      return dayjs(date).format(YMDHms);
    }
    case 'YMDStart': {
      const YMD = getMomentFormat('YYYY-MM-DD', style) + ' HH:mm:ss';
      return dayjs(date).startOf('day').format(YMD);
    }
    case 'YMDEnd': {
      const YMD = getMomentFormat('YYYY-MM-DD', style) + ' HH:mm:ss';
      return dayjs(date).endOf('day').format(YMD);
    }
    case 'YMDHm': {
      const YMDHm = getMomentFormat('YYYY-MM-DD', style) + ' HH:mm';
      return dayjs(date).format(YMDHm);
    }
    case 'YMD': {
      const YMD = getMomentFormat('YYYY-MM-DD', style);
      return dayjs(date).format(YMD);
    }
    case 'MD': {
      const MD = getMomentFormat('MM-DD', style);
      return dayjs(date).format(MD);
    }
    case 'Hms': {
      return dayjs(date).format('HH:mm:ss');
    }
    case 'Hm': {
      return dayjs(date).format('HH:mm');
    }
    case '年月日': {
      return dayjs(date).format('YYYY年MM月DD日');
    }
    default: {
      const defaultDateTime =
        getMomentFormat('YYYY-MM-DD', style) + ' HH:mm:ss';
      return dayjs(date).format(defaultDateTime);
    }
  }
}

/**
 * @name 传入的时间往前/后移动time分钟
 * @param date 必传参数 传入时间, 仅支持string | number | Date类型
 * @param opt 必传参数 控制时间前移minus | 后移plus
 * @param time 可选参数 时间偏移量, 默认移动1分钟
 * @returns 偏移后的时间字符串
 * @example
 * 举例时间 1678334400000 === 2023/03/09 12:00:00
 * adjustTimeMinutes(1678334400000, 'plus') --> '2023-03-09 12:01:00'
 * adjustTimeMinutes(1678334400000, 'minus') --> '2023-03-09 11:59:00'
 * adjustTimeMinutes('2023-03-09 12:00:00', 'plus') --> '2023-03-09 12:01:00'
 * adjustTimeMinutes('2023-03-09 12:00:00', 'minus') --> '2023-03-09 11:59:00'
 * 传入时间为字符串类型时, 为保证计算出有效准确的时间, 最好传入完整的 年月日+时分秒
 * adjustTimeMinutes('03-09 12:00:00', 'plus') --> '2001-03-09 12:01:00'
 * adjustTimeMinutes('09 12:00:00', 'plus') --> '2001-09-01 12:01:00'
 * adjustTimeMinutes('12:00:00', 'plus') --> ''
 * adjustTimeMinutes('test', 'plus') --> ''
 */
export const adjustTimeMinutes = (
  date: DateParamType,
  opt: AdjustTimeOptType,
  time = 1,
): string => {
  if (!date) {
    return '';
  }

  const newDate = new Date(date);
  if (!date || String(newDate) === 'Invalid Date') {
    return '';
  }

  switch (opt) {
    case 'plus': {
      newDate.setMinutes(newDate.getMinutes() + time);
      break;
    }
    case 'minus': {
      newDate.setMinutes(newDate.getMinutes() - time);
      break;
    }
    default: {
      break;
    }
  }

  return formatDateAndTime(newDate);
};

/**
 * @name 计算时间返回时间戳
 * @deprecated 建议使用moment方法替代, gyl项目涉及使用, 暂时不删
 * @param time 必传参数 时:分
 * @returns 计算后的时间戳
 * @example
 * getDateTime('12:01') --> 1678334460000
 */
export const getDateTime = (time: string): number => {
  const date = new Date();
  const [hours, minutes] = time.split(':');
  date.setHours(Number(hours), Number(minutes), 0, 0);
  return date.getTime();
};

/**格式化查询项传参 */
export const onFormatParamsCommon = (key: string, value: string | string[]) => {
  return {
    [key]: value ? value : undefined,
  };
};

/**格式化日期查询项传参 */
export const onFormatTimeRange = (key: string, time?: Date[]) => {
  const [start, end] = time || [];
  return {
    [`${key}Start`]: start ? formatDateAndTime(start) : undefined,
    [`${key}End`]: end ? formatDateAndTime(end) : undefined,
  };
};
