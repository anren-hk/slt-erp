import { Checkbox, DatePicker, Flex } from 'antd';
import dayjs from 'dayjs';
import { isArray } from 'lodash-es';
import type { LifespanRangePickerProps } from './LifespanRangePicker.types';
import { useLifespanRangePicker } from './useLifespanRangePicker';

export const LifespanRangePicker = (props: LifespanRangePickerProps) => {
  const {
    checked,
    disabled,
    startDate,
    endDate,
    needTime,
    hideLongValid,
    needMinDate,
    singleSideEditable,
    handleChecked,
    handleSelectedStartDate,
    handleSelectedEndDate,
  } = useLifespanRangePicker(props);

  return (
    <Flex gap={4} align="center">
      <DatePicker
        className="flex-1"
        placeholder="开始日期"
        showTime={needTime}
        minDate={needMinDate ? dayjs('1990') : undefined}
        disabled={(!singleSideEditable && checked) || disabled}
        value={startDate ? dayjs(startDate) : undefined}
        onChange={(_, dateString) =>
          handleSelectedStartDate(
            isArray(dateString) ? dateString[0] : dateString,
          )
        }
      />
      {checked ? null : (
        <>
          <span>至</span>
          <DatePicker
            className="flex-1"
            placeholder="结束日期"
            showTime={needTime}
            disabled={disabled}
            minDate={needMinDate ? dayjs('1990') : undefined}
            value={endDate ? dayjs(endDate) : undefined}
            onChange={(_, dateString) =>
              handleSelectedEndDate(
                isArray(dateString) ? dateString[0] : dateString,
              )
            }
          />
        </>
      )}
      {hideLongValid ? null : (
        <Checkbox
          className="ml-xs"
          checked={checked}
          disabled={disabled}
          onChange={(e) => {
            handleChecked(e.target.checked);
          }}
        >
          长期有效
        </Checkbox>
      )}
    </Flex>
  );
};
