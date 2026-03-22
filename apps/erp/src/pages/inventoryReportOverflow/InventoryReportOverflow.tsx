import { BatchDropdown, BizTable } from '@slt/biz-ui';
import { Button, Flex } from '@slt/base-ui';
import { BillTypeEnum, type RawValue } from '@slt/utils';

import { useCallback, useMemo } from 'react';

import { useInventoryReportOverflow } from './useInventoryReportOverflow';
import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';

import { lossSpillBillList } from '@slt/services';
import { BottomView } from './bottomView/BottomView';
import { formatDateAndTime } from '@slt/base-utils';
import dayjs from 'dayjs';
import { authIdsMap } from '@/constants/authIds';
import { UpdateRemark } from '@/components/biz';

//报溢单
const InventoryReportOverflow = () => {
  const { openTab } = useOpenTab();

  /**新增单据 */
  const handleAddInventoryCount = useCallback(() => {
    openTab(routerMap.inventoryReportOverFlowAdd.route);
  }, [openTab]);

  /**点击单号跳转详情页面 */
  const linkToInWarehouseDetail = useCallback(
    (id: string) => {
      if (id) {
        openTab(routerMap.inventoryReportOverFlowDetail.route, {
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
    refresh,
    setRefresh,
    reloadTable,
    onRowClick,
    beforeListData,
    beforeSearchData,
    batchDeletePurchaseBill,
  } = useInventoryReportOverflow({
    linkToInWarehouseDetail,
  });

  const bottomView = useMemo(() => {
    const { id = '' } = selectedRow || {};
    return <BottomView billId={id} refresh={refresh} />;
  }, [selectedRow, refresh]);

  const toolbar = {
    left: (
      <Flex gap={8}>
        <Button type="primary" authId="904" onClick={handleAddInventoryCount}>
          新增报溢单
        </Button>
        <BatchDropdown
          tableRef={tableRef}
          reload={reloadTable}
          deleteProps={{
            authId: '2096',
            tableId: 'inventoryReportOverFlow',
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
              return batchDeletePurchaseBill({ ids: ids.join(',') });
            },
          }}
          customItems={{
            before: [
              {
                key: 'updateRemark',
                authId: authIdsMap.inventoryReportOverFlow.updateRemark,
                label: (
                  <UpdateRemark<any>
                    tableRef={tableRef}
                    billType={BillTypeEnum.报溢单}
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
          api: lossSpillBillList(),
          beforeData: {
            beforeSearchData,
            beforeListData,
            beforeLabelInValueKeys: ['skuIdList'],
          },
          onRequestFinally: () => setRefresh(!refresh),
        }}
        table={{
          tableRef,
          id: 'inventoryReportOverFlow',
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
          },
        }}
        toolbar={toolbar}
        bottomView={bottomView}
      />
    </Flex>
  );
};

export default InventoryReportOverflow;
