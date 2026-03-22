import { useState, useEffect, forwardRef } from 'react';
import { Button, Space, RangePicker } from '@slt/base-ui';

import useStyles from './styles';
import dayjs from 'dayjs';
import type { Dayjs } from 'dayjs';
import type { DateRangeProps } from './interface';

/****
 * @components: DateRange
 * @description: 日期范围选择组件
 * @author: hyi
 * @description: 日期范围选择组件，支持今日、昨日、近七天、近一月
 * @date: 2025-03-20
 */
export default forwardRef<any, DateRangeProps>((props, ref) => {
  const [value, setValue] = useState<[Dayjs | null, Dayjs | null] | null>(
    props.value,
  );
  const [verify, setVerify] = useState<[Dayjs | null, Dayjs | null] | null>(
    props.value,
  );
  const { styles } = useStyles();

  useEffect(() => {
    setValue(props.value);
    setVerify(props.value);
  }, [props.value]);

  const { size, disabled = false, ...restProps } = props;

  const handleDisabledDate = (time: Dayjs) => {
    if (!time || !verify?.[0]) {
      return false;
    }

    return (
      time.diff(verify[0], 'month') > 5 || time.diff(verify[0], 'month') < -5
    );
  };

  const handleSetDateRange = (start: Dayjs, end: Dayjs) => {
    const dateRange: [Dayjs, Dayjs] = [start, end];
    const dateStrings: [string, string] = [
      start.format('YYYY-MM-DD'),
      end.format('YYYY-MM-DD'),
    ];
    setValue(dateRange);
    props.onChange?.(dateRange, dateStrings);
  };

  return (
    <div className={styles.dateRangeWrapper}>
      <RangePicker
        {...restProps}
        value={value}
        onCalendarChange={(value) => {
          setVerify(value);
        }}
        onChange={(value, values) => {
          setValue(value);
          props.onChange?.(value, values);
        }}
        className={styles.rangePicker}
        disabledDate={handleDisabledDate}
        ref={ref}
      />
      <Space.Compact className={styles.buttonGroup} size={size}>
        <Button
          disabled={disabled}
          onClick={() => {
            const startDate = dayjs().startOf('day');
            const endDate = dayjs().endOf('day');
            handleSetDateRange(startDate, endDate);
          }}
        >
          今日
        </Button>
        <Button
          disabled={disabled}
          onClick={() => {
            const startDate = dayjs().subtract(1, 'day').startOf('day');
            const endDate = dayjs().subtract(1, 'day').endOf('day');
            handleSetDateRange(startDate, endDate);
          }}
        >
          昨日
        </Button>
        <Button
          disabled={disabled}
          onClick={() => {
            const startDate = dayjs().subtract(6, 'day').startOf('day');
            const endDate = dayjs().endOf('day');
            handleSetDateRange(startDate, endDate);
          }}
        >
          近七天
        </Button>
        <Button
          disabled={disabled}
          onClick={() => {
            const startDate = dayjs().subtract(30, 'day').startOf('day');
            const endDate = dayjs().endOf('day');
            handleSetDateRange(startDate, endDate);
          }}
        >
          近一月
        </Button>
      </Space.Compact>
    </div>
  );
});
