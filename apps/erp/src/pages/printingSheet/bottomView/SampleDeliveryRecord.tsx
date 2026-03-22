import { Table } from '@slt/base-ui';
import type { PrintingBillDeliveryRecordVO } from '@slt/services';
import { SampleDeliveryRecordColumns } from './columns';

type SampleDeliveryRecordProps = {
  data: PrintingBillDeliveryRecordVO[];
};

/** 样书发货记录tab */
export const SampleDeliveryRecord = (props: SampleDeliveryRecordProps) => {
  const { data } = props;
  return (
    <Table
      className="mx-sm"
      id="tab_sampleDeliveryRecord_1746586977248"
      rowKey="id"
      resizableHeader
      pagination={false}
      columns={SampleDeliveryRecordColumns}
      dataSource={data}
      scroll={{ y: 'auto' }}
    />
  );
};
