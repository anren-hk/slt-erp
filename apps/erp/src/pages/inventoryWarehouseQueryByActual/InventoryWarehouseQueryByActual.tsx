import { useTabRefresh } from '@/hooks/useTabRefresh';
import { Flex, IconFont, Typography } from '@slt/base-ui';
import { BizTable, type BizTableRef } from '@slt/biz-ui';
import {
  inventoryBusinessChangeList,
  type InventoryBusinessChangeVO,
} from '@slt/services';
import { useCallback, useRef } from 'react';
import { useInventoryWarehouseQueryByActual } from './useInventoryWarehouseQueryByActual';

//实际库存变动明细
const InventoryWarehouseQueryByActual = () => {
  const tableRef = useRef<BizTableRef<InventoryBusinessChangeVO>>(null);
  useTabRefresh({
    refreshFunc: () => {
      tableRef.current?.reload();
    },
  });

  const reloadTable = useCallback(() => {
    tableRef.current?.reload();
  }, [tableRef]);
  const {
    form,
    summaryData,
    initialValues,
    beforeBalanceTotal,
    searchColumns,
    tableColumns,
    beforeSearchData,
  } = useInventoryWarehouseQueryByActual(reloadTable);

  const toolbar = {
    left: (
      <Flex gap={30}>
        <Flex align="center">
          <IconFont type="icon-icon_caigou" className="mr-xxs text-[16px]" />
          <Typography.Text>此前库存余量：</Typography.Text>
          <Typography.Text className="text-[20px] font-strong leading-[28px]">
            {beforeBalanceTotal?.beforeStockTotal}
          </Typography.Text>
        </Flex>
        <Flex align="center">
          <IconFont type="icon-icon_jine" className="mr-xxs text-[16px]" />
          <Typography.Text>此前库存余额：</Typography.Text>
          <Typography.Text className="text-[20px] font-strong leading-[28px]">
            {beforeBalanceTotal.beforeBalanceTotal}
          </Typography.Text>
        </Flex>
      </Flex>
    ),
  };

  return (
    <Flex vertical className="h-full">
      <BizTable
        requestConfig={{
          api: inventoryBusinessChangeList(),
          beforeData: {
            beforeLabelInValueKeys: ['warehouseCategoryId'],
            beforeSearchData,
          },
        }}
        table={{
          rowSelection: false,
          tableRef,
          id: 'inventoryWarehouseQueryByActual',
          rowKey: 'id',
          columns: tableColumns,
          wrapperClassName: 'p-sm',
        }}
        summaryData={summaryData}
        showRowIndex
        search={{
          form,
          searchColumns,
          initialValues,
        }}
        toolbar={toolbar}
      />
    </Flex>
  );
};

export default InventoryWarehouseQueryByActual;
