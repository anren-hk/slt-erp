import dayjs from 'dayjs';
import type { ICheckList } from './ConfigForm.types';
import type { SelectProps } from 'antd';
import { message } from 'antd';
import type { LabeledValue } from 'antd/es/select';
import type { RangePickerProps } from 'antd/es/date-picker';
import { getDateTimeRangesMap } from '@slt/utils';

/**
 * @name 获取基于当前时间的时间预设范围
 * @param showMore 是否展示更多(本月，近7天，近30天)时间范围(默认: 全部展示)
 * @returns 预设时间范围
 */
export const getDateTimeRanges = (
  showMore = true,
): RangePickerProps['presets'] => {
  const rangesMap = getDateTimeRangesMap();

  const ranges = [
    {
      label: '今天',
      value: rangesMap.today,
    },
    {
      label: '昨天',
      value: rangesMap.yesterday,
    },
    {
      label: '本周',
      value: rangesMap.thisWeek,
    },
    ...(showMore
      ? [
        {
          label: '本月',
          value: rangesMap.thisMonth,
        },
        {
          label: '上月',
          value: rangesMap.lastMonth,
        },
        {
          label: '近3天',
          value: rangesMap.last3Days,
        },
        {
          label: '近7天',
          value: rangesMap.last7Days,
        },
        {
          label: '近30天',
          value: rangesMap.last30Days,
        },
        {
          label: '近90天',
          value: rangesMap.last90Days,
        },
      ]
      : []),
  ] as RangePickerProps['presets'];

  return ranges;
};

export const timeSpecTypes = {
  今天: 1,
  昨天: 2,
  本周: 3,
  本月: 4,
  上月: 5,
  近3天: 6,
  近7天: 7,
  近30天: 8,
  近90天: 9,
};

/**
 * 全局校验 批量查询 字段输入是否符合规则
 * @param checkList 检验的规则数组；其中的 rules 数组的正则表达式，不可直接传入正则表达式
 * @param value 被检验的文案
 * @returns Boolean true=通过，false=不通过
 */
export const checkInputRules = (checkList: ICheckList, value: string) => {
  /** 多个单号：匹配数字、逗号、回车 */
  const batchNumNos = /^[0-9\n,]*$/;

  const valueStr = String(value);
  const { rules = [], tip = '' } = checkList;
  const checkPass = rules.every((rule: RegExp) => {
    let itemCheckPass = !rule.test(valueStr);
    // 某些匹配规则输入的字符符合规则返回true
    if (rule === batchNumNos) {
      itemCheckPass = !itemCheckPass;
    }
    if (itemCheckPass) {
      message.destroy();
      message.warning(tip);
    }

    return itemCheckPass;
  });
  return checkPass;
};

/**
 * select数据变化后，已选的数据也发生改变
 */
export const onSelectOptionsUpdateValueChange = (
  props: Pick<
    SelectProps,
    'labelInValue' | 'value' | 'onChange' | 'options' | 'mode'
  >,
) => {
  const { labelInValue, value, onChange, options = [], mode } = props;

  // 若没有开启labelInValue，则label改变了，数据也会跟着改变的，不需要再次change
  if (!labelInValue) {
    return;
  }

  // 多选且labelInValue为true的情况下，value是数组
  if (labelInValue && mode && value) {
    const newValue = value?.map((ele: LabeledValue) => {
      const { value } = ele;
      const newValue = options?.find((item) => item.value === value);
      if (newValue) {
        return newValue;
      }
      return ele;
    });

    onChange?.(newValue, options);
  }

  if (labelInValue && !mode && value) {
    const newValue = options?.find(
      (item) => item.value === (value as LabeledValue)['value'],
    );
    if (newValue) {
      onChange?.(newValue, options);
    }
  }
};

export const handleLine = (value: any) =>
  typeof value === 'string' ? value.replace(/\n|\r\n|↵/g, '\n') : value;
