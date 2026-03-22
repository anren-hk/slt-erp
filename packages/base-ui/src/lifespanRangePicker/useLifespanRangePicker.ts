import { useCallback, useEffect, useState } from 'react';
import dayjs from 'dayjs';
import type {
  LifespanRangePickerProps,
  LifespanRangePickerValue,
} from './LifespanRangePicker.types';
import { defaultDateFormat } from '@slt/base-utils';

export const useLifespanRangePicker = (props: LifespanRangePickerProps) => {
  const {
    value,
    disabled,
    needTime = true,
    hideLongValid = false,
    fieldNames,
    needMinDate,
    singleSideEditable = false,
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
        setStartDate(
          (singleSideEditable
            ? value?.[start]
            : dayjs().format(defaultDateFormat.time)) as string,
        );
        setEndDate('');
      } else {
        setChecked(false);
        setStartDate(value?.[start]);
        setEndDate(value?.[end]);
      }
    }
  }, [value, start, end, longValid, singleSideEditable]);

  const handleTriggerChange = useCallback(
    (changedValue: LifespanRangePickerValue) => {
      const { startDate = '', endDate = '', checked } = changedValue;
      if (checked) {
        onChange?.({
          [start]: startDate,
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

  /** 选择开始时间 */
  const handleSelectedStartDate = useCallback(
    (dateString: string) => {
      const dateStr = dateString || '';
      if (endDate) {
        const startTimestamp = dayjs(dateStr).valueOf();
        const endTimestamp = dayjs(endDate).valueOf();
        if (endTimestamp < startTimestamp) {
          // 结束时间早于开始时间
          setEndDate(dateStr);
          setStartDate(endDate);
          handleTriggerChange({
            startDate: endDate,
            endDate: dateStr,
            checked,
          });
          return;
        }
      }

      setStartDate(dateStr);
      handleTriggerChange({
        startDate: dateStr,
        endDate,
        checked,
      });
    },
    [endDate, checked, handleTriggerChange],
  );

  /** 选择结束时间 */
  const handleSelectedEndDate = useCallback(
    (dateString: string) => {
      const dateStr = dateString || '';
      if (startDate) {
        const startTimestamp = dayjs(startDate).valueOf();
        const endTimestamp = dayjs(dateStr).valueOf();
        if (endTimestamp < startTimestamp) {
          // 结束时间早于开始时间
          setEndDate(startDate);
          setStartDate(dateStr);
          handleTriggerChange({
            startDate: dateStr,
            endDate: startDate,
            checked,
          });
          return;
        }
      }

      setEndDate(dateStr);
      handleTriggerChange({
        startDate,
        endDate: dateStr,
        checked,
      });
    },
    [startDate, checked, handleTriggerChange],
  );

  /** 勾选长期有效按钮 */
  const handleChecked = useCallback(
    (value: boolean) => {
      setChecked(value);
      let currentDate = startDate;
      if (value) {
        // 选择长期有效时需清空选中的结束日期,
        setEndDate('');
        if (!singleSideEditable) {
          // 开始日期不支持单边修改时，要设为当前时间
          currentDate = dayjs().format(
            needTime ? defaultDateFormat.time : defaultDateFormat.day,
          );
          setStartDate(currentDate);
        }
      }

      handleTriggerChange({
        startDate: currentDate,
        endDate: '',
        checked: value,
      });
    },
    [handleTriggerChange, needTime, startDate],
  );

  return {
    checked,
    disabled,
    startDate,
    endDate,
    needTime,
    hideLongValid,
    needMinDate,
    singleSideEditable,
    handleSelectedStartDate,
    handleSelectedEndDate,
    handleChecked,
  };
};
