import { Table } from '@slt/base-ui';
import type { PrintingBillDeliveryRecordVO } from '@slt/services';
import { getDeliveryRecordColumns } from './columns';
import type { PrintingSheetType } from '../types';
import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';

type DeliveryRecordProps = {
  data: PrintingBillDeliveryRecordVO[];
  /** 印刷单类型：1、申请单  2、通知单 */
  sheetType: PrintingSheetType;
};

/** 发货记录tab */
export const DeliveryRecord = (props: DeliveryRecordProps) => {
  const { data, sheetType } = props;
  const { openTab } = useOpenTab();

  const handleToOutWarehouse = (id?: string) => {
    if (!id) {
      return;
    }

    openTab(routerMap.outWarehouseDetail.route, {
      search: {
        id,
      },
    });
  };
  return (
    <Table
      className="mx-sm"
      id="tab_deliveryRecord_1746587448890"
      rowKey="id"
      resizableHeader
      pagination={false}
      columns={getDeliveryRecordColumns({ sheetType, handleToOutWarehouse })}
      dataSource={data}
      scroll={{ y: 'auto' }}
    />
  );
};
