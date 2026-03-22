import { authIdsMap } from '@/constants/authIds';
import { Button, Flex, Space } from '@slt/base-ui';
import { formatDateAndTime } from '@slt/base-utils';
import { BatchDropdown, BizTable, ExportBusinessType } from '@slt/biz-ui';
import {
  billPurchasePageQuery,
  billPurchaseTotalData,
  type BillPurchasePageQueryDTO,
  type BillPurchasePageQueryParams,
  type PurchaseBillGoodsDTO,
} from '@slt/services';
import { BillTypeEnum, type RawValue } from '@slt/utils';
import dayjs from 'dayjs';
import { useMemo } from 'react';
import { BottomView } from '../bottomView/BottomView';
import {
  defaultBillStatusList,
  getColumns,
  getSearchColumns,
  summaryData,
} from './columns';
import { usePurchaseOrderList } from './usePurchaseOrderList';
import { ExportOrder, UpdateRemark } from '@/components/biz';
import { useReceiptDetail } from '../bottomView/components/receiptDetail/useReceiptDetail';
import { usePurchaseBillDetailGoodsColumns } from '@/hooks/bizHooks/receipt/usePurchaseBillGoodsColumns';
import { ExportType } from '../types';
import { PublishCloudWarehouse } from './publishCloudWarehouse';

import { useOpenTab } from '@/hooks/useOpenTab';

const PurchaseOrderList = () => {
  const {
    tableRef,
    selectedRow,
    initialSearchValues,
    departmentOptions,
    queryParams = {},
    stopPurchaseBill,
    linkToPurchaseOrderAdd,
    linkToPurchaseOrderDetail,
    onReload,
    onRowClick,
    batchDeletePurchaseBill,
    beforeSearchData,
    cancelPurchaseBill,
    beforeListData,
  } = usePurchaseOrderList();
  const { expandColumn, ...receiptDetailProps } = useReceiptDetail({
    billId: selectedRow?.id,
  });

  const { basicColumns: detailColumns } = usePurchaseBillDetailGoodsColumns({
    billType: BillTypeEnum.采购订单,
    expandColumn,
  });

  const search = useMemo(() => {
    return {
      searchColumns: getSearchColumns({ departmentOptions }),
      enableQuerySettings: true,
      initialValues: {
        ...initialSearchValues,
        billDateTimeStart: formatDateAndTime(
          dayjs().startOf('day').subtract(6, 'd'),
        ),
        billDateTimeEnd: formatDateAndTime(dayjs().endOf('day')),
        billStatusList: defaultBillStatusList,
      },
    };
  }, [departmentOptions, initialSearchValues]);
  const { openTab } = useOpenTab();
  const columns = useMemo(() => {
    return getColumns({
      tableRef,
      linkToPurchaseOrderDetail,
      cancelPurchaseBill,
      stopPurchaseBill,
      openTab,
    });
  }, [
    cancelPurchaseBill,
    linkToPurchaseOrderDetail,
    stopPurchaseBill,
    tableRef,
    openTab,
  ]);

  const toolbarLeft = useMemo(() => {
    return (
      <Space className="mx-xs">
        <Button
          type="primary"
          onClick={linkToPurchaseOrderAdd}
          authId={authIdsMap.purchaseOrder.add}
        >
          新增采购订单
        </Button>
        <BatchDropdown
          tableRef={tableRef}
          reload={onReload}
          deleteProps={{
            authId: authIdsMap.purchaseOrder.batchDelete,
            tableId: 'purchaseOrderList',
            content: (
              <>
                <div>是否确认删除所选数据</div>
                <div className="text-text-secondary">
                  注：删除时会自动过滤单据状态=已确认的单据
                </div>
              </>
            ),
            batchResult: true,
            optName: '删除草稿',
            onConfirm: (ids: RawValue[]) => {
              return batchDeletePurchaseBill({ ids: ids.join(',') });
            },
          }}
          customItems={{
            before: [
              {
                key: 'updateRemark',
                authId: authIdsMap.purchaseOrder.updateRemark,
                label: (
                  <UpdateRemark<BillPurchasePageQueryDTO>
                    tableRef={tableRef}
                    billType={BillTypeEnum.采购订单}
                  />
                ),
              },
              {
                key: 'publishCloudWarehouse',
                authId: authIdsMap.purchaseOrder.publishWarehouse,
                label: (
                  <PublishCloudWarehouse<BillPurchasePageQueryDTO>
                    tableRef={tableRef}
                  />
                ),
              },
            ],
          }}
        />
      </Space>
    );
  }, [batchDeletePurchaseBill, linkToPurchaseOrderAdd, onReload, tableRef]);

  const bottomView = useMemo(() => {
    const { id = '' } = selectedRow || {};
    return (
      <BottomView
        billId={id}
        detailColumns={detailColumns}
        {...receiptDetailProps}
      />
    );
  }, [selectedRow, receiptDetailProps, detailColumns]);

  return (
    <Flex className="h-full w-full">
      <BizTable
        requestConfig={{
          extraParams: {
            billType: BillTypeEnum.采购订单,
          },
          api: billPurchasePageQuery(),
          beforeData: {
            beforeSearchData,
            beforeListData,
            beforeLabelInValueKeys: ['skuIdList'],
          },
        }}
        search={search}
        table={{
          id: 'purchaseOrderList',
          columns,
          tableRef,
          rowKey: 'id',
          rowSelection: {
            type: 'checkbox',
          },
          autoRowClickStyle: true,
          onRow: (record) => {
            return {
              onClick: () => {
                onRowClick(record);
              },
            };
          },
        }}
        summaryApi={billPurchaseTotalData}
        summaryData={summaryData}
        toolbar={{
          left: toolbarLeft,
          right: (
            <Flex className="mr-sm">
              <ExportOrder<
                BillPurchasePageQueryDTO,
                BillPurchasePageQueryParams,
                PurchaseBillGoodsDTO
              >
                tableId="purchaseOrderList"
                detailTableId="purchaseOrderGoodsList"
                authId="2375"
                exportType={ExportBusinessType.采购订单导出}
                theme="单据"
                showReceiptInfo={false}
                tableRef={tableRef}
                listColumns={columns}
                detailColumns={detailColumns}
                queryParams={queryParams}
                showExportConfig={false}
                idListKey="billIdList"
                extraValues={{
                  detailQueryCondition: {
                    bomExportType: ExportType['按组合明细导出'],
                  },
                }}
              />
            </Flex>
          ),
        }}
        bottomView={bottomView}
        tableWrapperClassName="mx-xs"
      />
    </Flex>
  );
};

export default PurchaseOrderList;
