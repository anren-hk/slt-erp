import { Table } from '@slt/base-ui';
import type { PrintingBillGoodsDetailVO } from '@slt/services';
import { goodDetailColumns } from './columns';

type GoodDetailProps = {
  data: PrintingBillGoodsDetailVO[];
};

/** 商品明细tab */
export const GoodDetail = (props: GoodDetailProps) => {
  const { data } = props;
  return (
    <Table
      className="mx-sm"
      id="tab_goodDetail_1746585524683"
      rowKey="id"
      resizableHeader
      pagination={false}
      columns={goodDetailColumns}
      dataSource={data}
      scroll={{ y: 'auto' }}
    />
  );
};
