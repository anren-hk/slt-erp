import type { SummaryColumnFields } from '@slt/base-ui';
import { AssessmentIndexEnumObj } from '../types';

/** 消息校验展示时长(s) */
export const MESSAGE_DURATION = 4;

export const NOT_TERMINATE_DATA_MSG =
  '仅支持对【未开始、执行中】的销售目标做操作，请重新选择';

export const NOT_CANCEL_TERMINATE_DATA_MSG =
  '仅支持对【已终止】的销售目标做操作，请重新选择';

export const NOT_DELETE_DATA_MSG =
  '仅支持对【未开始、已终止】的销售目标做操作，请重新选择';

export const MONTHS_LIST = [
  '1月',
  '2月',
  '3月',
  'Q1小计',
  '4月',
  '5月',
  '6月',
  'Q2小计',
  '7月',
  '8月',
  '9月',
  'Q3小计',
  '10月',
  '11月',
  '12月',
  'Q4小计',
];

/** 季度在数组中的位置 */
export const QUARTER_INDEX = [3, 7, 11, 15];

export const ONLY_MONTHS_LIST = [
  '1月',
  '2月',
  '3月',
  '4月',
  '5月',
  '6月',
  '7月',
  '8月',
  '9月',
  '10月',
  '11月',
  '12月',
];

/** 英文月份数组，最后一位是year */
export const MONTHS_EN_LIST = [
  'month1',
  'month2',
  'month3',
  'month4',
  'month5',
  'month6',
  'month7',
  'month8',
  'month9',
  'month10',
  'month11',
  'month12',
  'year',
];

export const getSummaryData = (assessIndex: number) => {
  const needDecimals = assessIndex === AssessmentIndexEnumObj.销售额 ? 2 : 0;
  return [
    {
      key: 'targetValue',
      needDecimals: needDecimals,
    },
    {
      key: 'targetRate',
      needDecimals: 2,
    },
    {
      key: 'yearTargetValue',
      needDecimals: needDecimals,
    },
    {
      key: 'yearTargetRate',
      needDecimals: 2,
    },
    {
      key: 'yearAwaitDistributionAmount',
      needDecimals: needDecimals,
    },
    ...MONTHS_EN_LIST.slice(0, -1).map((monthName) => {
      return { key: monthName + 'TargetValue', needDecimals: needDecimals };
    }),
  ] as SummaryColumnFields[];
};

/** 销售总目标最大值 */
export const TOTAL_TARGET_MAX = 999999999999.99;
