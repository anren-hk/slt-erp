import {
  type DateOptionDTO,
  type RangePickerValueType,
  type RangePickerWithExternalOptionsProps,
} from './RangePickerWithExternalOptions.type';
import { useCallback, useEffect, useMemo, useState } from 'react';
import type { Dayjs } from 'dayjs';
import { DateTimeRangeType, getDateTimeRangesMap } from '@slt/utils';
import { cx } from 'antd-style';
import { defaultDateFormat } from '@slt/base-utils';
import { Flex, Form, Space } from 'antd';
import { Button } from '../../button/Button';
import { RangePicker } from '../rangePicker/RangePicker';

/** 默认的外置快捷日期选项 */
const defaultOptions = [
  { label: '今天', value: DateTimeRangeType.Today },
  { label: '近7天', value: DateTimeRangeType.Last7Days },
  { label: '近一月', value: DateTimeRangeType.Last30Days },
];

/** 带有外部快捷选项的日期范围选择器 */
export const RangePickerWithExternalOptions = (
  props: RangePickerWithExternalOptionsProps,
) => {
  const {
    options = defaultOptions,
    value: propsValue,
    onChange: propsOnChange,
    onClickOption,
    ...restProps
  } = props;
  const {
    format = defaultDateFormat.time,
    startFormat,
    endFormat,
    fieldNames,
  } = restProps || {};
  const { start: startName = 'start', end: endName = 'end' } = fieldNames || {};

  const form = Form.useFormInstance();

  const startDateFormat = useMemo(
    () => (startFormat || format) as string,
    [startFormat, format],
  );
  const endDateFormat = useMemo(
    () => (endFormat || format) as string,
    [endFormat, format],
  );
  const optionKeys = useMemo(() => options.map((i) => i.value), [options]);

  const [selectedOption, setSelectedOption] = useState<DateTimeRangeType>();

  /** 点击快捷选项 */
  const handleClickOption = useCallback(
    (type: DateTimeRangeType) => {
      setSelectedOption(type);
      let rangeValue: Dayjs[] = [];
      const rangeMap = getDateTimeRangesMap();
      switch (type) {
        case DateTimeRangeType.Today:
          rangeValue = rangeMap.today;
          break;
        case DateTimeRangeType.Last7Days:
          rangeValue = rangeMap.last7Days;
          break;
        case DateTimeRangeType.Last30Days:
          rangeValue = rangeMap.last30Days;
          break;
        default:
          break;
      }

      if (rangeValue.length) {
        const [startTime, endTime] = rangeValue;
        const startStr = startTime.format(startDateFormat);
        const endStr = endTime.format(endDateFormat);
        propsOnChange?.(rangeValue as RangePickerValueType, [startStr, endStr]);
        // 时间区间 后端都用两个参数: xxxStart xxxEnd，通过 form 额外设置
        form.setFieldsValue({ [startName]: startStr, [endName]: endStr });
        onClickOption?.();
      }
    },
    [
      startDateFormat,
      endDateFormat,
      form,
      startName,
      endName,
      propsOnChange,
      onClickOption,
    ],
  );

  /** 获取外置快捷选项支持的日期的string类型
   * * [{ key: 'last7Days', start: '2025-12-10', end: '2025-12-16' }]
   * * 日期string是否含时分秒由format决定
   */
  const handleOptionDateStringMap = useCallback(() => {
    const rangeMap = getDateTimeRangesMap();
    const optionList = options.reduce((total: DateOptionDTO[], item) => {
      const [start, end] = rangeMap[item.value];
      if (start && end) {
        total.push({
          key: item.value,
          start: start.format(startDateFormat),
          end: end.format(endDateFormat),
        });
      }
      return total;
    }, []);

    return optionList;
  }, [endDateFormat, options, startDateFormat]);

  /** 根据选择的日期范围匹配快捷选项 */
  const handleMatchOption = useCallback(
    (value: RangePickerValueType) => {
      if (value?.[0] && value?.[1]) {
        const [startDate, endDate] = value;
        const startStr = startDate.format(startDateFormat);
        const endStr = endDate.format(endDateFormat);

        // 若手动选择的日期范围在快捷选项中，则选中对应的快捷选项
        const list = handleOptionDateStringMap();
        const selectedOptionKey = list.find(
          (r) => r.start === startStr && r.end === endStr,
        )?.key;
        if (selectedOptionKey && optionKeys.includes(selectedOptionKey)) {
          setSelectedOption(selectedOptionKey);
        } else {
          setSelectedOption(undefined);
        }
      } else {
        // 未选择日期范围，重置快捷选项的选中状态
        setSelectedOption(undefined);
      }
    },
    [endDateFormat, handleOptionDateStringMap, optionKeys, startDateFormat],
  );

  useEffect(() => {
    if (!propsValue?.length) {
      setSelectedOption(undefined);
    } else {
      handleMatchOption(propsValue);
    }
  }, [handleMatchOption, propsValue, propsValue?.length]);

  return (
    <Flex align="center" gap={8}>
      <Space.Compact>
        {options.map((i) => (
          <Button
            key={i.value}
            variant="outlined"
            color={selectedOption === i.value ? 'primary' : 'default'}
            className={cx('px-xs', selectedOption === i.value ? 'z-10' : '')}
            onClick={() => handleClickOption(i.value)}
          >
            {i.label}
          </Button>
        ))}
      </Space.Compact>
      <RangePicker {...restProps} value={propsValue} onChange={propsOnChange} />
    </Flex>
  );
};
