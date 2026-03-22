import { Form, Typography, type TableColumnType } from '@slt/base-ui';
import { getValidatedValue, type CommonRecord } from '@slt/base-utils';
import {
  bossTaskImportListByPage,
  type BossTaskImportListByPageDTO,
} from '@slt/services';
import { enumToOptions, PLACEHOLDER } from '@slt/utils';
import dayjs from 'dayjs';
import { isNil } from 'lodash-es';
import { useEffect, useMemo, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ImportBusinessType } from '../importButton/constants';
import type { QueryFormListItem } from '../queryForm/QueryForm.types';
import { BizTable } from '../table/BizTable';
import type { BizTableRef } from '../table/types';
import { Color, Notice } from './constants';

export const ImportResultList = () => {
  const tableRef = useRef<BizTableRef<CommonRecord>>(null);

  const [searchParams] = useSearchParams();
  const businessType = searchParams.get('businessType') ?? undefined;
  const [form] = Form.useForm<Record<string, any>>();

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

  const searchColumns: QueryFormListItem[] = useMemo(() => {
    return [
      {
        type: 'select',
        fieldProps: {
          options: enumToOptions(ImportBusinessType),
        },
        formItemProps: {
          label: '业务类型',
          name: 'businessType',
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
          options: enumToOptions(Notice),
        },
        formItemProps: {
          label: '导入状态',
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
        title: '业务类型',
        dataIndex: 'businessName',
        key: 'businessName',
        width: 200,
      },
      {
        title: '导入文件名',
        dataIndex: 'sourceFileName',
        key: 'sourceFileName',
        width: 200,
        render: (_, record) => {
          const { sourceFileName, sourceFileUrl } = record;
          if (!sourceFileName) {
            return PLACEHOLDER;
          }
          if (!sourceFileUrl) {
            return sourceFileName;
          }
          return (
            <Typography.Link href={sourceFileUrl} download>
              {sourceFileName}
            </Typography.Link>
          );
        },
      },
      {
        width: 'time',
        title: '导入时间',
        dataIndex: 'gmtCreate',
        key: 'gmtCreate',
      },
      {
        width: 'time',
        title: '完成时间',
        dataIndex: 'gmtFinished',
        key: 'gmtFinished',
      },
      {
        title: '导入状态',
        dataIndex: 'status',
        key: 'status',
        width: 200,
        render: (status: keyof typeof Color) => {
          const color = Color[status];
          return <span style={{ color }}>{status}</span>;
        },
      },
      {
        title: '导入明细',
        dataIndex: 'importDetail',
        key: 'importDetail',
        width: 400,
        render: (_, record) => {
          const { fileUrl, failReason, taskStatus } = record;
          if (fileUrl || taskStatus === Notice['导入成功']) {
            return (
              <span>
                本次导入数量合计{record.totalNumber}条，
                <Typography.Text type="success">
                  {getValidatedValue(record.successNumber)}
                </Typography.Text>
                条成功，
                <Typography.Text type="danger">
                  {getValidatedValue(record.failedNumber)}
                </Typography.Text>
                条失败
              </span>
            );
          } else {
            return <span>{failReason}</span>;
          }
        },
      },
      {
        title: '失败清单',
        dataIndex: 'failList',
        key: 'failList',
        width: 200,
        fixed: 'right',
        render: (_, record) => {
          const { taskStatus, fileUrl } = record;
          if (
            (taskStatus === Notice.导入失败 ||
              taskStatus === Notice.导入部分失败) &&
            fileUrl
          ) {
            return (
              <Typography.Link href={record.fileUrl}>
                下载失败清单
              </Typography.Link>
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
          taskType: 1,
        },
      }}
      table={{
        tableRef,
        rowKey: 'id',
        id: 'importResultList',
        columns: tableColumns,
        rowSelection: false,
        wrapperClassName: 'px-sm',
      }}
      toolbar={{
        left: (
          <Typography.Text type="secondary">
            导入结果只保留近30天的记录，请及时下载失败清单
          </Typography.Text>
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
          businessType: isNil(businessType) ? undefined : businessType,
        },
      }}
    />
  );
};
