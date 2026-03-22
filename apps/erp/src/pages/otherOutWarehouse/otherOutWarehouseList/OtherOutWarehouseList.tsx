import { useOtherOutWarehouseList } from './useOtherOutWarehouseList';
import { getColumns, getSearchColumns } from './columns';

import { billTransferBillPageQuery } from '@slt/services';
import { BatchDropdown, BizTable } from '@slt/biz-ui';
import { formatDateAndTime } from '@slt/base-utils';

import { Button, Flex } from '@slt/base-ui';
import { BillTypeEnum, type RawValue } from '@slt/utils';

import { useMemo } from 'react';
import dayjs from 'dayjs';
import { BottomView } from '../bottomView/BottomView';
import { authIdsMap } from '@/constants/authIds';
import { UpdateRemark } from '@/components/biz';

// 单据列表
const OtherOutWarehouseList = () => {
  const {
    tableRef,
    selectedRow,
    reloadTable,
    onRowClick,
    beforeListData,
    beforeSearchData,
    cancelTransferBillCancel,
    handleAddOtherOutWarehouse,
    linkToOtherOutWarehouseDetail,
    batchDeletePurchaseBill,
  } = useOtherOutWarehouseList();

  const search = useMemo(() => {
    return {
      searchColumns: getSearchColumns(),
      initialValues: {
        billDateTimeStart: formatDateAndTime(
          dayjs().startOf('day').subtract(6, 'd'),
        ),
        billDateTimeEnd: formatDateAndTime(dayjs().endOf('day')),
      },
    };
  }, []);

  const columns = useMemo(() => {
    return getColumns({
      tableRef,
      cancelTransferBillCancel,
      linkToOtherOutWarehouseDetail,
    });
  }, [tableRef, cancelTransferBillCancel, linkToOtherOutWarehouseDetail]);

  const bottomView = useMemo(() => {
    const { id = '' } = selectedRow || {};
    return <BottomView billId={id} />;
  }, [selectedRow]);

  const toolbar = {
    left: (
      <Flex gap={8}>
        <Button
          type="primary"
          authId={authIdsMap.otherOutWarehouse.add}
          onClick={handleAddOtherOutWarehouse}
        >
          新增其他出库单
        </Button>
        <BatchDropdown
          tableRef={tableRef}
          reload={reloadTable}
          deleteProps={{
            authId: authIdsMap.otherOutWarehouse.deleteDraft,
            tableId: 'OtherOutWarehouseList',
            optName: '删除草稿',
            content: (
              <>
                <div>是否确认删除所选数据</div>
                <div className="text-text-secondary">
                  注：批量删除时，仅支持删除草稿状态的单据
                </div>
              </>
            ),
            batchResult: true,
            onConfirm: (ids: RawValue[]) => {
              return batchDeletePurchaseBill({ ids: ids.join(',') });
            },
          }}
          customItems={{
            before: [
              {
                key: 'updateRemark',
                authId: authIdsMap.otherOutWarehouse.updateRemark,
                label: (
                  <UpdateRemark<any>
                    tableRef={tableRef}
                    billType={BillTypeEnum.其他出库单}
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
          api: billTransferBillPageQuery(),
          beforeData: {
            beforeSearchData,
            beforeListData,
            beforeLabelInValueKeys: ['skuIdList'],
          },
        }}
        table={{
          tableRef,
          id: 'OtherOutWarehouseList',
          rowKey: 'id',
          columns,
          rowSelection: { type: 'checkbox' },
          wrapperClassName: 'px-sm',
          autoRowClickStyle: true,
          onRow: (record) => {
            return {
              onClick: () => {
                onRowClick(record);
              },
            };
          },
        }}
        showRowIndex
        clearSelectedOnReset
        search={{ ...search }}
        toolbar={toolbar}
        bottomView={bottomView}
      />
    </Flex>
  );
};

export default OtherOutWarehouseList;
