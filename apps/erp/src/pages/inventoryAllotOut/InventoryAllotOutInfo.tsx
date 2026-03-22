import { Button, Flex } from '@slt/base-ui';
import { BatchDropdown, BizTable } from '@slt/biz-ui';
import { BillTypeEnum, type RawValue } from '@slt/utils';

import { useCallback, useMemo } from 'react';

import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import {
  defaultBillStatusList,
  useInventoryReportLoss,
} from './useInventoryAllotOutInfo';

import { formatDateAndTime } from '@slt/base-utils';
import { billTransferBillPageQuery } from '@slt/services';
import dayjs from 'dayjs';
import { BottomView } from './bottomView/BottomView';
import { authIdsMap } from '@/constants/authIds';
import { UpdateRemark } from '@/components/biz';

// 调拨出库单列表
const InventoryReportLoss = () => {
  const { openTab } = useOpenTab();

  /**新增单据 */
  const handleAddInventoryCount = useCallback(() => {
    openTab(routerMap.inventoryAllotOutAdd.route);
  }, [openTab]);

  /**点击单号跳转详情页面 */
  const linkToInWarehouseDetail = useCallback(
    (id: string) => {
      if (id) {
        openTab(routerMap.inventoryAllotOutDetail.route, {
          search: { id },
        });
      }
    },
    [openTab],
  );

  const {
    billNo,
    tableRef,
    selectedRow,
    searchColumns,
    tableColumns,
    reloadTable,
    onRowClick,
    beforeListData,
    beforeSearchData,
    batchDeletePurchaseBill,
  } = useInventoryReportLoss({
    linkToInWarehouseDetail,
  });

  const bottomView = useMemo(() => {
    const { id = '' } = selectedRow || {};
    return <BottomView billId={id} />;
  }, [selectedRow]);

  const toolbar = {
    left: (
      <Flex gap={8}>
        <Button type="primary" authId="2158" onClick={handleAddInventoryCount}>
          新增调拨出库单
        </Button>
        <BatchDropdown
          tableRef={tableRef}
          reload={reloadTable}
          deleteProps={{
            authId: '2159',
            tableId: 'InventoryAllotOutInfo',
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
                authId: authIdsMap.inventoryAllotOut.updateRemark,
                label: (
                  <UpdateRemark<any>
                    tableRef={tableRef}
                    billType={BillTypeEnum.调拨出库单}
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
          id: 'inventoryReportLoss',
          rowKey: 'id',
          columns: tableColumns,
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
        search={{
          searchColumns,
          initialValues: {
            billNo,
            billDateTimeStart: formatDateAndTime(
              dayjs().startOf('day').subtract(6, 'd'),
            ),
            billDateTimeEnd: formatDateAndTime(dayjs().endOf('day')),
            billStatusList: defaultBillStatusList,
          },
        }}
        toolbar={toolbar}
        bottomView={bottomView}
      />
    </Flex>
  );
};

export default InventoryReportLoss;
