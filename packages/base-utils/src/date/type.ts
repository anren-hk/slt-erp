/** 需转换成的时间格式 */
export type FormatType =
  | 'YMDHms'
  | 'YMDStart'
  | 'YMDEnd'
  | 'YMDHm'
  | 'YMD'
  | 'MD'
  | 'Hms'
  | 'Hm'
  | '年月日';

/** 日期(年月日)值 间隔符号 */
export type IntervalSymbolType = '-' | '.' | '/';

/** 时间相关函数传入的date参数类型 */
export type DateParamType = string | number | Date | undefined;

/** 传入时间前移|后移 类型 */
export type AdjustTimeOptType = 'plus' | 'minus';
