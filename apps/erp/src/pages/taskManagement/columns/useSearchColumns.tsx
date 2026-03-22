import { type QueryFormListItem } from '@slt/biz-ui';
import type { TaskManagementType } from '@slt/utils';
import {
  enumToOptions,
  TaskManagementModule,
  TaskModuleExecStatus,
  getDateTimeRangesMap,
} from '@slt/utils';
import { bossTaskGetTitle } from '@slt/services';
import dayjs from 'dayjs';
import { useMemo } from 'react';
import type { CommonRecord } from '@slt/base-utils';
import type { FormInstance } from '@slt/base-ui';
import { Form } from '@slt/base-ui';

export const useSearchColumns = (props: {
  form: FormInstance<CommonRecord>;
}) => {
  const { form } = props;
  const time = getDateTimeRangesMap();
  const initialValues = {
    executionTime: [dayjs(), dayjs()],
    startTime: time?.today[0]?.format('YYYY-MM-DD 00:00:00'),
    endTime: time?.today[0]?.format('YYYY-MM-DD 23:59:59'),
  };
  const taskModule = Form.useWatch<TaskManagementType>('taskModule', form);
  const searchColumns: QueryFormListItem[] = useMemo(
    () => [
      {
        type: 'rangePicker',
        key: 'executionTime',
        formItemProps: {
          label: '时间范围',
          name: 'executionTime',
        },
        fieldProps: {
          placeholder: '请选择',
          startFormat: 'YYYY-MM-DD 00:00:00',
          endFormat: 'YYYY-MM-DD 23:59:59',
          fieldNames: {
            start: 'startTime',
            end: 'endTime',
          },
        },
      },
      {
        type: 'select',
        key: 'taskModule',
        fieldProps: {
          maxTagCount: 'responsive',
          showSearch: true,
          options: enumToOptions(TaskManagementModule),
          onChange: () => {
            form?.resetFields(['taskCodeList']);
          },
        },
        formItemProps: {
          label: '任务模块',
          name: 'taskModule',
        },
      },
      {
        type: 'apiSelect',
        key: 'taskCodeList',
        fieldProps: {
          allowClear: true,
          mode: 'multiple',
          maxTagCount: 'responsive',
          request: bossTaskGetTitle,
          fieldNames: { label: 'key', value: 'value' },
          params: {
            moduleCode: taskModule,
          },
        },
        itemUpdateConfig: {
          shouldUpdateKey: 'taskModule',
        },
        formItemProps: {
          label: '任务标题',
          name: 'taskCodeList',
        },
      },
      {
        type: 'select',
        key: 'taskStatus',
        fieldProps: {
          maxTagCount: 'responsive',
          options: enumToOptions(TaskModuleExecStatus),
        },
        formItemProps: {
          label: '任务状态',
          name: 'taskStatus',
        },
      },
    ],
    [form, taskModule],
  );

  return {
    searchColumns,
    initialValues,
  } as const;
};
