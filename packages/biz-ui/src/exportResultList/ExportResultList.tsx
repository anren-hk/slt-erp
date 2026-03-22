import {
  Form,
  ReloadOutlined,
  Typography,
  type TableColumnType,
} from '@slt/base-ui';
import { type CommonRecord } from '@slt/base-utils';
import {
  bossTaskImportListByPage,
  type BossTaskImportListByPageDTO,
} from '@slt/services';
import { enumToOptions, ExportResultEnum } from '@slt/utils';
import dayjs from 'dayjs';
import { isNil } from 'lodash-es';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import type { QueryFormListItem } from '../queryForm/QueryForm.types';
import { BizTable } from '../table/BizTable';
import type { BizTableRef } from '../table/types';
import { ExportBusinessType } from './constants';
import type { ExportForm } from './type';
import { useRequest } from 'ahooks';

type ExportResultListProps = {
  /**当前页面是否激活 */
  isActive?: boolean;
};

const TIME = 2000;

export const ExportResultList = (props: ExportResultListProps) => {
  const { isActive } = props;
  const [shouldPoll, setShouldPoll] = useState(false);
  const [form] = Form.useForm<ExportForm>();
  const tableRef = useRef<BizTableRef<CommonRecord>>(null);

  const [searchParams] = useSearchParams();
  const businessType = searchParams.get('businessType') ?? undefined;

  const { cancel } = useRequest(
    () => {
      tableRef.current?.silentReload();
      return Promise.resolve();
    },
    {
      pollingInterval: TIME,
      // 开始轮训的条件(当前tab页是否被激活)
      ready: isActive && shouldPoll,
      // 页面隐藏时停止轮询
      pollingWhenHidden: false,
      // 页面重新可见时立即刷新一次
      refreshOnWindowFocus: true,
      // 1秒内重复聚焦不会重复刷新
      focusTimespan: 1000,
    },
  );

  useEffect(() => {
    const paramsObject = Object.fromEntries(searchParams.entries());

    if (Object.keys(paramsObject).length > 0) {
      tableRef.current?.reload();
    }
  }, [searchParams]);

  const areDatesOnTheSameDay = (date1: string | Date, date2: string | Date) => {
    const d1 = new Date(date1);
    const d2 = new Date(date2);

    return (
      d1.getUTCFullYear() === d2.getUTCFullYear() &&
      d1.getUTCMonth() === d2.getUTCMonth() &&
      d1.getUTCDate() === d2.getUTCDate()
    );
  };

  const automaticUpdateList = useCallback(
    (data: BossTaskImportListByPageDTO[]) => {
      if (data.length) {
        return data.some(
          (v) =>
            v.taskStatus === ExportResultEnum['正在导出'] ||
            v.taskStatus === ExportResultEnum['等待导出'],
        );
      } else {
        return false;
      }
    },
    [],
  );

  const beforeListData = useCallback(
    (data: BossTaskImportListByPageDTO[]) => {
      const hasPendingTasks = automaticUpdateList(data);
      // 根据是否有待处理任务来控制轮询状态
      setShouldPoll(hasPendingTasks);

      return data;
    },
    [automaticUpdateList],
  );

  const searchColumns: QueryFormListItem[] = useMemo(() => {
    return [
      {
        type: 'select',
        fieldProps: {
          options: enumToOptions(ExportBusinessType),
          mode: 'multiple',
          maxTagCount: 'responsive',
        },
        formItemProps: {
          label: '业务类型',
          name: 'businessTypeList',
        },
      },
      {
        key: 'timeRange',
        type: 'rangePicker',
        fieldProps: {
          fieldNames: {
            start: 'startTime',
            end: 'endTime',
          },
          onChange: (value: string | Date[]) => {
            if (!isNil(value)) {
              const isSameDay = areDatesOnTheSameDay(value[0], value[1]);

              if (isSameDay) {
                // 获取用户选择的日期
                const selectedDate = dayjs(value[0]);

                // 获取当天的0点 (00:00:00)
                const day1 = selectedDate
                  .startOf('day')
                  .format('YYYY-MM-DD HH:mm:ss');

                // 获取当天的23点59分59秒
                const day2 = selectedDate
                  .endOf('day')
                  .format('YYYY-MM-DD HH:mm:ss');

                // 设置表单的startTime字段为用户选择日期的0点
                form.setFieldValue('startTime', day1);

                // 设置表单的endTime字段为用户选择日期的23:59:59
                form.setFieldValue('endTime', day2);
              }
            }
          },
        },
        formItemProps: {
          label: '时间范围',
          name: 'timeRange',
        },
      },
      {
        type: 'select',
        fieldProps: {
          options: enumToOptions(ExportResultEnum, [
            ExportResultEnum['等待导出'],
          ]),
        },
        formItemProps: {
          label: '导出结果',
          name: 'taskStatus',
        },
      },
    ];
  }, [form]);

  const tableColumns = useMemo<
    TableColumnType<BossTaskImportListByPageDTO>[]
  >(() => {
    return [
      {
        width: 'remark',
        title: '业务模块',
        key: 'businessName',
      },
      {
        width: 300,
        title: '文件名',
        key: 'sourceFileName',
      },
      {
        width: 'time',
        title: '导出时间',
        key: 'gmtCreate',
      },
      {
        width: 'time',
        title: '完成时间',
        key: 'gmtFinished',
      },
      {
        title: '导出结果',
        key: 'status',
      },
      {
        width: 'action',
        title: '操作',
        key: 'action',
        render: (_, record) => {
          if (record.taskStatus === 2) {
            return (
              <Typography.Link href={record.fileUrl}>下载</Typography.Link>
            );
          }
        },
      },
    ];
  }, []);

  return (
    <BizTable
      requestConfig={{
        api: bossTaskImportListByPage(),
        extraParams: {
          taskType: 2,
        },
        beforeData: {
          beforeListData: beforeListData,
        },
      }}
      table={{
        tableRef,
        rowKey: 'id',
        id: 'exportResultList',
        columns: tableColumns,
        rowSelection: false,
        wrapperClassName: 'px-sm',
      }}
      toolbar={{
        right: (
          <ReloadOutlined
            className="clickable-icon pr-sm text-[16px]"
            onClick={() => {
              tableRef.current?.reload();
            }}
          />
        ),
      }}
      showRowIndex
      search={{
        form,
        searchColumns,
        initialValues: {
          // 默认时间范围为当天
          timeRange: [dayjs().startOf('day'), dayjs().endOf('day')],
          startTime: dayjs().startOf('day').format('YYYY-MM-DD HH:mm:ss'),
          endTime: dayjs().endOf('day').format('YYYY-MM-DD HH:mm:ss'),
          businessTypeList: isNil(businessType) ? [] : [+businessType],
        },
      }}
    />
  );
};
