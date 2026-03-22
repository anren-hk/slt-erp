import { Checkbox, DatePicker, Flex } from 'antd';
import type { ValidTimeRangePickerProps } from './type';
import { useValidTimeRangePicker } from './useValidTimeRangePicker';
import dayjs from 'dayjs';

export const ValidTimeRangePicker = (props: ValidTimeRangePickerProps) => {
  const {
    checked,
    disabled,
    startDate,
    endDate,
    needTime,
    hideLongValid,
    handleChecked,
    handlePickerChange,
  } = useValidTimeRangePicker(props);

  return (
    <Flex gap={4} align="center" className="w-full">
      <DatePicker.RangePicker
        className="flex-1"
        allowEmpty={[false, true]}
        showTime={needTime}
        disabled={[Boolean(disabled), Boolean(checked || disabled)]}
        placeholder={['开始日期', checked ? '' : '结束日期']}
        value={[
          startDate ? dayjs(startDate) : undefined,
          endDate ? dayjs(endDate) : undefined,
        ]}
        onChange={handlePickerChange}
      />
      {hideLongValid ? null : (
        <Checkbox
          className="ml-xs"
          checked={checked}
          disabled={disabled}
          onChange={(e) => {
            handleChecked(e.target.checked);
          }}
        >
          长期
        </Checkbox>
      )}
    </Flex>
  );
};
