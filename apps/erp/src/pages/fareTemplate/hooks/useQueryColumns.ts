import type { QueryFormListItem } from '@slt/biz-ui';
import { useMemo } from 'react';
import { templateSchemeOptions } from '../utils';

export const useQueryColumns = () => {
  const queryColumns: QueryFormListItem[] = useMemo(
    () => [
      {
        type: 'rangePicker',
        formItemProps: {
          label: '创建时间',
          name: 'gmtCreate',
        },
        fieldProps: {
          showTime: true,
          fieldNames: {
            start: 'gmtCreateStart',
            end: 'gmtCreateEnd',
          },
        },
      },
      {
        type: 'input',
        formItemProps: {
          label: '模板名称',
          name: 'templateName',
        },
      },
      {
        type: 'select',
        formItemProps: {
          label: '运费方案',
          name: 'templateScheme',
        },
        fieldProps: {
          options: templateSchemeOptions,
        },
      },
    ],
    [],
  );

  return {
    queryColumns,
  };
};
