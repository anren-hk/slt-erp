import { ColumnWidth, type TableColumnType } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import { PLACEHOLDER } from '@slt/utils';
import { OrderDetails } from '../orderDetails/OrderDetails';

export const getColumns = () => {
  return [
    {
      key: 'index',
      title: '序号',
      width: 60,
      render: (_, _record, index) => index + 1,
    },
    {
      key: 'saleOrderId',
      title: '内部订单号',
      width: 200,
      render: (text) => {
        return text ? (
          <OrderDetails saleOrderId={text} text={text} copyable />
        ) : (
          PLACEHOLDER
        );
      },
    },
    {
      key: 'logisticsName',
      title: '物流公司',
    },
    {
      key: 'logisticsNo',
      title: '物流单号',
      width: 200,
    },
    {
      key: 'payTime',
      title: '付款时间',
      width: ColumnWidth.MiddleTime,
    },
    {
      key: 'deliveryTime',
      title: '发货时间',
      width: ColumnWidth.MiddleTime,
    },
  ] as TableColumnType<CommonRecord>[];
};
