import { useTabRefresh } from '@/hooks/useTabRefresh';
import { Typography, type TableColumnType } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import type { BizTableRef } from '@slt/biz-ui';
import {
  basicSupplierMerchantSelectInput,
  omsAfterSaleStrategyNameSelect,
  type AfterSaleStrategyExecuteRecordVO,
} from '@slt/services';
import {
  AfterSalesBusinessType,
  CooperativeStatusEnum,
  enumToOptions,
} from '@slt/utils';
import dayjs from 'dayjs';
import { useCallback, useMemo, useRef } from 'react';

export const useColumns = () => {
  const tableRef = useRef<BizTableRef<CommonRecord>>(null);

  const reloadTable = useCallback(() => {
    tableRef.current?.reload();
  }, [tableRef]);

  useTabRefresh({
    refreshFunc: () => {
      reloadTable();
    },
  });
  const columns: TableColumnType<AfterSaleStrategyExecuteRecordVO>[] = [
    {
      title: '内部售后单号',
      key: 'afterSaleOrderId',
    },
    {
      title: '策略名称',
      key: 'strategyName',
    },
    {
      title: '售后类型',
      key: 'mallAfterSaleTypeName',
    },
    {
      title: '执行操作',
      key: 'operationExecuted',
    },
    {
      title: '执行结果',
      key: 'executionResult',
      render: (executionResult: number) => {
        return (
          <Typography.Text color={executionResult === 1 ? 'success' : 'danger'}>
            {executionResult === 1 ? '成功' : '失败'}
          </Typography.Text>
        );
      },
    },
    {
      title: '失败原因',
      key: 'failureReason',
    },

    {
      title: '线上售后单号',
      key: 'afterExtOriginalId',
    },
    {
      title: '内部订单号',
      key: 'saleOrderId',
    },
    {
      title: '线上交易单号',
      key: 'extOriginalId',
    },
    {
      width: 'time',
      title: '申请时间',
      key: 'applicationTime',
    },
    {
      width: 'time',
      title: '执行时间',
      key: 'executionTime',
    },
    {
      title: '退款金额',
      key: 'refundRealAmount',
    },
  ];
  const searchColumns = useMemo(() => {
    return [
      {
        type: 'rangePicker',
        fieldProps: {
          fieldNames: {
            start: 'executionTimeStart',
            end: 'executionTimeEnd',
          },
          showTime: {
            defaultValue: [
              dayjs('00:00:00', 'HH:mm:ss'),
              dayjs('23:59:59', 'HH:mm:ss'),
            ],
          },
        },
        formItemProps: {
          label: '执行时间',
          name: 'executionTime',
          initialValue: [
            dayjs().startOf('day').subtract(6, 'd'),
            dayjs().endOf('day'),
          ],
        },
      },
      {
        type: 'input',
        key: 'afterSaleOrderId',
        formItemProps: { label: '内部售后单号', name: 'afterSaleOrderId' },
        fieldProps: { placeholder: '请输入' },
      },
      {
        type: 'input',
        key: 'afterExtOriginalId',
        formItemProps: { label: '线上售后单号', name: 'afterExtOriginalId' },
        fieldProps: { placeholder: '请输入' },
      },
      {
        type: 'input',
        key: 'saleOrderId',
        formItemProps: { label: '内部订单号', name: 'saleOrderId' },
        fieldProps: { placeholder: '请输入' },
      },
      {
        type: 'input',
        key: 'extOriginalId',
        formItemProps: { label: '线上交易单号', name: 'extOriginalId' },
        fieldProps: { placeholder: '请输入' },
      },
      {
        key: 'shopId',
        type: 'shopSelect',
        fieldProps: {
          placeholder: '请选择店铺',
          params: {
            enable: true,
          },
        },
        formItemProps: {
          label: '店铺',
          name: 'shopId',
        },
      },
      {
        type: 'supplierSelect',
        formItemProps: {
          label: '供应商',
          name: 'supplierId',
          style: { margin: 0 },
        },
        fieldProps: {
          placeholder: '请选择',
          params: {
            cooperationStatus: CooperativeStatusEnum.已合作,
          },
          request: basicSupplierMerchantSelectInput,
        },
      },
      {
        type: 'select',
        formItemProps: {
          label: '售后类型',
          name: 'mallAfterSaleTypeList',
        },
        fieldProps: {
          mode: 'multiple',
          placeholder: '请选择',
          options: enumToOptions(AfterSalesBusinessType),
        },
      },
      {
        type: 'apiSelect',
        fieldProps: {
          request: omsAfterSaleStrategyNameSelect,
          // mode: 'multiple',
          params: {
            enable: true,
          },
        },
        formItemProps: {
          label: '策略名称',
          name: 'strategyId',
        },
      },
      {
        type: 'select',
        formItemProps: { label: '执行结果', name: 'executionResult' },
        fieldProps: {
          placeholder: '请选择',
          options: [
            { label: '成功', value: 1 },
            { label: '失败', value: 0 },
          ],
        },
      },
      {
        type: 'rangePicker',
        fieldProps: {
          fieldNames: {
            start: 'applicationTimeStart',
            end: 'applicationTimeEnd',
          },
          showTime: {
            defaultValue: [
              dayjs('00:00:00', 'HH:mm:ss'),
              dayjs('23:59:59', 'HH:mm:ss'),
            ],
          },
        },
        formItemProps: {
          label: '申请时间',
          name: 'applicationTime',
          initialValue: [],
        },
      },
    ];
  }, []);

  return {
    tableRef,
    columns,
    searchColumns,
    reloadTable,
  };
};
