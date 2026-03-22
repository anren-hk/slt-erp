import { Table } from '@slt/base-ui';
import type { PrintingBillOfferVO } from '@slt/services';
import { getOfferListColumns } from './columns';
import type { PrintingSheetType } from '../types';

type OfferListProps = {
  /** 印刷单类型：1、申请单  2、通知单 */
  sheetType: PrintingSheetType;
  data: PrintingBillOfferVO[];
};

/** 报价信息tab */
export const OfferList = (props: OfferListProps) => {
  const { data, sheetType } = props;
  return (
    <Table
      className="mx-sm"
      id="tab_offerList_1746585543120"
      rowKey="id"
      resizableHeader
      pagination={false}
      columns={getOfferListColumns(sheetType)}
      dataSource={data}
      scroll={{ y: 'auto' }}
    />
  );
};
