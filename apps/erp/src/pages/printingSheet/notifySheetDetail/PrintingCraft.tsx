import { Partition, Table } from '@slt/base-ui';
import { printingCraftTableColumns } from './utils/constants';
import type { PrintingCraftProps } from './types';

/** 印刷工艺 */
export const PrintingCraft = (props: PrintingCraftProps) => {
  const { id, value = [] } = props;

  return (
    <Partition title="印刷工艺" id={id}>
      <Table
        id="printingCraft_1746523808282"
        rowKey="key"
        resizableHeader
        pagination={false}
        columns={printingCraftTableColumns}
        dataSource={value}
      />
    </Partition>
  );
};
