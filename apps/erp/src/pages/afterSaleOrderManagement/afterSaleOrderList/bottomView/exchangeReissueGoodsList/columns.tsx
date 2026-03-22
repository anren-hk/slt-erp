import type { TableColumnType } from '@slt/base-ui';
import { ColumnWidth, Typography, Tag } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import {
  OrderStatus,
  OrderStatusColor,
} from '@/pages/order/orderManagement/constants';

export const getColumns = (): TableColumnType<CommonRecord>[] => {
  return [
    {
      width: 'rowIndex',
      dataIndex: 'rowIndex',
      key: 'rowIndex',
      render: (val, record, idx: number) => idx + 1,
    },
    {
      width: ColumnWidth.Action,
      title: '内部订单号',
      dataIndex: 'id',
      key: 'id',
      render: (value) => {
        return value ? (
          <Typography.Text copyable title={value}>
            {value}
          </Typography.Text>
        ) : (
          '-'
        );
      },
    },
    {
      width: ColumnWidth.Remark,
      title: '订单状态',
      dataIndex: 'orderStatusCaption',
      key: 'orderStatusCaption',
      render: (value, record) => {
        const { orderStatus, exceptionName } = record;
        return value ? (
          <Tag
            color={
              OrderStatusColor[orderStatus as keyof typeof OrderStatusColor]
            }
            className="rounded-sm"
          >
            {value}
            {OrderStatus.Exception === orderStatus && exceptionName
              ? `（${exceptionName}）`
              : null}
          </Tag>
        ) : null;
      },
    },
    {
      width: ColumnWidth.Remark,
      title: '仓库',
      dataIndex: 'warehouseName',
      key: 'warehouseName',
    },
    {
      width: ColumnWidth.Remark,
      title: '物流公司',
      dataIndex: 'logisticsName',
      key: 'logisticsName',
    },
    {
      width: ColumnWidth.Action,
      title: '物流单号',
      dataIndex: 'logisticsNo',
      key: 'logisticsNo',
      render: (value) => {
        return value ? (
          <Typography.Text copyable title={value}>
            {value}
          </Typography.Text>
        ) : (
          '-'
        );
      },
    },
    {
      width: ColumnWidth.Time,
      title: '审核时间',
      dataIndex: 'confirmTime',
      key: 'confirmTime',
    },
    {
      width: ColumnWidth.Time,
      title: '打印时间',
      dataIndex: 'printTime',
      key: 'printTime',
    },
    {
      width: ColumnWidth.Time,
      title: '发货时间',
      dataIndex: 'deliveryTime',
      key: 'deliveryTime',
    },
  ];
};
