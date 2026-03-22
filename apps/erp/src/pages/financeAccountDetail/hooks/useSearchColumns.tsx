import { defaultDateFormat } from '@slt/base-utils';
import type { QueryFormListItem } from '@slt/biz-ui';
import { financeSettleAccountSelectInputV2 } from '@slt/services';
import dayjs from 'dayjs';
import { useMemo } from 'react';

export const useSearchColumns = () => {
  const searchColumns = useMemo((): QueryFormListItem[] => {
    return [
      {
        formItemProps: {
          label: '单据日期',
          name: 'billDateTime',
        },
        key: 'billDateTime',
        type: 'rangePicker',
        fieldProps: {
          needMinDate: true,
          placeholder: '请选择单据日期',
          allowClear: true,
          fieldNames: {
            start: 'billDateTimeStart',
            end: 'billDateTimeEnd',
          },
          startFormat: 'YYYY-MM-DD 00:00:00',
          endFormat: 'YYYY-MM-DD 23:59:59',
          minDate: dayjs('1990-01-01', defaultDateFormat.day),
        },
      },
      {
        formItemProps: {
          label: '账户',
          name: 'account',
        },
        key: 'account',
        type: 'bankAccountSelect',
        fieldProps: {
          allowClear: false,
          request: financeSettleAccountSelectInputV2,
          labelInValue: true,
        },
      },
    ];
  }, []);

  return { searchColumns };
};
