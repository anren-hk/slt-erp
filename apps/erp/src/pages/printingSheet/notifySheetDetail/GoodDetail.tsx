import { Partition, Table } from '@slt/base-ui';
import { goodDetailTableColumns } from './utils/constants';
import type { GoodDetailProps } from './types';

/** 商品明细 */
export const GoodDetail = (props: GoodDetailProps) => {
  const { id, value } = props;

  return (
    <Partition title="商品明细" id={id}>
      <Table
        id="goodDetail_1746523132747"
        rowKey="id"
        resizableHeader
        pagination={false}
        columns={goodDetailTableColumns}
        dataSource={value ? [value] : []}
      />
    </Partition>
  );
};
