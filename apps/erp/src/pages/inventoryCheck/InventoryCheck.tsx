import { BatchDropdown, BizTable } from '@slt/biz-ui';
import { stockTakePageQuery } from '@slt/services';
import { formatDateAndTime } from '@slt/base-utils';
import { Button, Flex } from '@slt/base-ui';
import { BillTypeEnum, type RawValue } from '@slt/utils';

import { useInventoryCheck } from './useInventoryCheck';
import dayjs from 'dayjs';
import { authIdsMap } from '@/constants/authIds';
import { UpdateRemark } from '@/components/biz';

//库存盘点
const InventoryCheck = () => {
  const {
    tableRef,
    resourceBillNo,
    reloadTable,
    searchColumns,
    tableColumns,
    batchStockTakeBatchDelete,
    handleAddInventoryCount,
  } = useInventoryCheck();

  const toolbar = {
    left: (
      <Flex gap={8}>
        <Button type="primary" authId="896" onClick={handleAddInventoryCount}>
          新增盘点
        </Button>
        <BatchDropdown
          tableRef={tableRef}
          reload={reloadTable}
          deleteProps={{
            authId: '2094',
            tableId: 'inventoryCheck',
            optName: '删除草稿',
            content: (
              <>
                <div>是否确认删除所选数据</div>
                <div className="text-text-secondary">
                  注：删除时会自动过滤单据状态=已确认的单据
                </div>
              </>
            ),
            batchResult: true,
            onConfirm: (ids: RawValue[]) => {
              return batchStockTakeBatchDelete({ ids: ids.join(',') });
            },
          }}
          customItems={{
            before: [
              {
                key: 'updateRemark',
                authId: authIdsMap.inventoryCheckOrder.updateRemark,
                label: (
                  <UpdateRemark<any>
                    tableRef={tableRef}
                    billType={BillTypeEnum.盘点单}
                  />
                ),
              },
            ],
          }}
        />
      </Flex>
    ),
  };
  return (
    <Flex vertical className="h-full">
      <BizTable
        requestConfig={{
          api: stockTakePageQuery(),
          beforeData: {
            beforeLabelInValueKeys: ['skuIdList'],
          },
        }}
        table={{
          tableRef,
          id: 'inventoryCheck',
          rowKey: 'id',
          columns: tableColumns,
          rowSelection: { type: 'checkbox' },
          wrapperClassName: 'px-sm',
        }}
        showRowIndex
        clearSelectedOnReset
        search={{
          searchColumns,
          initialValues: {
            billNo: resourceBillNo,
            billDateTimeStart: formatDateAndTime(
              dayjs().startOf('day').subtract(6, 'd'),
            ),
            billDateTimeEnd: formatDateAndTime(dayjs().endOf('day')),
          },
        }}
        toolbar={toolbar}
      />
    </Flex>
  );
};

export default InventoryCheck;
