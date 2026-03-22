import { Table } from '@slt/base-ui';
import type { PrintingBillReceiveRecordVO } from '@slt/services';
import { getReceiveRecordColumns } from './columns';
import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import type { PrintingSheetType } from '../types';

type ReceiveRecordProps = {
  data: PrintingBillReceiveRecordVO[];
  /** 印刷单类型：1、申请单  2、通知单 */
  sheetType: PrintingSheetType;
};

/** 收货记录tab */
export const ReceiveRecord = (props: ReceiveRecordProps) => {
  const { data, sheetType } = props;
  const { openTab } = useOpenTab();

  const handleToInWarehouse = (id?: string) => {
    if (!id) {
      return;
    }

    openTab(routerMap.inWarehouseDetail.route, {
      search: {
        id,
      },
    });
  };

  return (
    <Table
      className="mx-sm"
      id="tab_receiveRecord_1746589153589"
      rowKey="id"
      resizableHeader
      pagination={false}
      columns={getReceiveRecordColumns({ sheetType, handleToInWarehouse })}
      dataSource={data}
      scroll={{ y: 'auto' }}
    />
  );
};
