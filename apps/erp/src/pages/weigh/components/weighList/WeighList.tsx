import { useMemo } from 'react';
import {
  ColumnWidth,
  Empty,
  Flex,
  SyncOutlined,
  Table,
  Typography,
  type TableColumnType,
} from '@slt/base-ui';
import { formatShowWeightV2, type CommonRecord } from '@slt/base-utils';
import { OrderDetails } from '@/pages/orderDetails/OrderDetails';
import type { OmsSaleOrderSettleWeighMatchOrderDTO } from '@slt/services';

type Props = {
  dataSource: OmsSaleOrderSettleWeighMatchOrderDTO[];
  onClear: () => void;
};

export const WeighList = (props: Props) => {
  const { dataSource, onClear } = props;

  const columns: Array<TableColumnType<CommonRecord>> = useMemo(() => {
    return [
      {
        width: 'rowIndex',
        title: '序号',
        key: 'rowIndex',
        render: (_value, _record, index) => index + 1,
      },
      {
        width: ColumnWidth.Action,
        title: '内部订单号',
        key: 'saleOrderId',
        render: (value) => {
          return value ? (
            <OrderDetails saleOrderId={value} text={value} copyable />
          ) : null;
        },
      },
      {
        width: ColumnWidth.Remark,
        title: '物流公司',
        key: 'logisticsName',
      },
      {
        width: ColumnWidth.Action,
        title: '物流单号',
        key: 'logisticsNo',
      },
      {
        width: ColumnWidth.Remark,
        title: '预估重量（kg）',
        key: 'totalWeight',
        render: (val: string) => formatShowWeightV2(val),
      },
      {
        width: ColumnWidth.Remark,
        title: '称重重量（kg）',
        key: 'weighWeight',
        render: (val: string) => formatShowWeightV2(val),
      },
    ];
  }, []);

  return (
    <Flex className="h-full w-full bg-white">
      {dataSource?.length > 0 ? (
        <Flex vertical className="flex-1">
          <Flex align="center" className="mb-sm h-[28px]">
            已称重包裹数量
            <div className="relative top-[-1px] ml-xs text-xl font-[600] text-primary">
              {dataSource?.length}
            </div>
            <Typography.Link onClick={onClear} className="ml-lg">
              重置 <SyncOutlined />
            </Typography.Link>
          </Flex>
          <Flex className="flex-1 overflow-hidden">
            <Table
              id="weighList"
              rowKey="id"
              dataSource={dataSource}
              columns={columns}
              pagination={false}
              resizableHeader
              columnsSetting
              scroll={{ y: 'auto' }}
            />
          </Flex>
        </Flex>
      ) : (
        <Flex vertical className="flex-1">
          <Flex className="mb-[100px] text-lg font-[600]">扫描结果</Flex>
          <Empty />
        </Flex>
      )}
    </Flex>
  );
};
