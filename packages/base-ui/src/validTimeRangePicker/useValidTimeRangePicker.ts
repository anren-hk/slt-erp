import { useCallback, useEffect, useState } from 'react';
import type { Dayjs } from 'dayjs';
import type {
  ValidTimeRangePickerProps,
  ValidTimeRangePickerValue,
} from './type';

export const useValidTimeRangePicker = (props: ValidTimeRangePickerProps) => {
  const {
    value,
    disabled,
    needTime = true,
    hideLongValid = false,
    fieldNames,
    onChange,
  } = props;
  const {
    start = 'startTime',
    end = 'endTime',
    longValid = 'noExpiration',
  } = fieldNames || {};

  const [checked, setChecked] = useState(false); // 是否勾选[长期有效]
  const [startDate, setStartDate] = useState(''); // 开始日期
  const [endDate, setEndDate] = useState(''); // 结束日期

  useEffect(() => {
    if (value) {
      if (value?.[longValid]) {
        // 勾选长期有效
        setChecked(true);
        setStartDate(value?.[start] as string);
        setEndDate('');
      } else {
        setChecked(false);
        setStartDate(value?.[start] as string);
        setEndDate(value?.[end] as string);
      }
    }
  }, [value, start, end, longValid]);

  const handleTriggerChange = useCallback(
    (changedValue: ValidTimeRangePickerValue) => {
      const { startDate = '', endDate = '', checked } = changedValue;
      if (checked) {
        onChange?.({
          [start]: startDate,
          [end]: endDate,
          [longValid]: checked,
        });
      } else {
        if (start && end) {
          onChange?.({
            [start]: startDate,
            [end]: endDate,
          });
        } else {
          onChange?.(undefined);
        }
      }
    },
    [longValid, start, end, onChange],
  );

  const handlePickerChange = useCallback(
    (
      _: [Dayjs | null, Dayjs | null] | null,
      dateStrings: [string, string] | null,
    ) => {
      const [startDate = '', endDate = ''] = dateStrings || [];
      setStartDate(startDate);
      setEndDate(endDate);
      handleTriggerChange({
        startDate,
        endDate,
        checked,
      });
    },
    [checked, handleTriggerChange],
  );

  /** 勾选长期有效按钮 */
  const handleChecked = useCallback(
    (value: boolean) => {
      setChecked(value);
      if (value) {
        // 选择长期有效时需清空选中的结束日期
        setEndDate('');
      }

      handleTriggerChange({
        startDate,
        endDate: '',
        checked: value,
      });
    },
    [startDate, handleTriggerChange],
  );

  return {
    checked,
    disabled,
    startDate,
    endDate,
    needTime,
    hideLongValid,
    // handleSelectedStartDate,
    // handleSelectedEndDate,
    handlePickerChange,
    handleChecked,
  };
};
