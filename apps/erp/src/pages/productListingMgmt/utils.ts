import type { DatePickerProps } from '@slt/base-ui';
import type { Dayjs } from 'dayjs';

const getYearMonth = (date: Dayjs) => date.year() * 12 + date.month();

export const disabled31DaysDate: DatePickerProps['disabledDate'] = (
  current,
  { from, type },
) => {
  if (from) {
    const minDate = from.add(-31, 'days');
    const maxDate = from.add(31, 'days');

    switch (type) {
      case 'year':
        return (
          current.year() < minDate.year() || current.year() > maxDate.year()
        );

      case 'month':
        return (
          getYearMonth(current) < getYearMonth(minDate) ||
          getYearMonth(current) > getYearMonth(maxDate)
        );

      default:
        return Math.abs(current.diff(from, 'days')) >= 31;
    }
  }

  return false;
};
