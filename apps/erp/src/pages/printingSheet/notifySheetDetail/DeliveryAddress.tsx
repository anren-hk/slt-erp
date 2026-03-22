import { Partition, Table } from '@slt/base-ui';
import { getAddressTableColumns } from './utils/constants';
import type { DeliveryAddressProps } from './types';

/** 收货地址 */
export const DeliveryAddress = (props: DeliveryAddressProps) => {
  const { id, value = [] } = props;

  return (
    <Partition title="收货地址" id={id}>
      <Table
        id="1745387554443"
        rowKey="key"
        resizableHeader
        pagination={false}
        columns={getAddressTableColumns()}
        dataSource={value}
      />
    </Partition>
  );
};
