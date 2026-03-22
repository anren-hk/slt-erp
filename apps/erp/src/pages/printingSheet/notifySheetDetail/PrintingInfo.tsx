import { Partition, Table } from '@slt/base-ui';
import { printingDetailTableColumns } from './utils/constants';
import type { PrintingInfoProps } from './types';

/** 印装信息 */
export const PrintingInfo = (props: PrintingInfoProps) => {
  const { id, value = [] } = props;

  return (
    <Partition title="印装信息" id={id}>
      <Table
        id="printingInfo_1746523633334"
        rowKey="key"
        resizableHeader
        pagination={false}
        columns={printingDetailTableColumns}
        dataSource={value}
      />
    </Partition>
  );
};
