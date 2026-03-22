import { Button, Flex, Space } from '@slt/base-ui';
import { formatDateAndTime } from '@slt/base-utils';
import { BatchDropdown, BizTable, ExportBusinessType } from '@slt/biz-ui';
import {
  billPurchaseBillTotalDataService,
  billPurchasePageQuery,
  type BillPurchasePageQueryDTO,
  type BillPurchasePageQueryParams,
  type PurchaseBillGoodsDTO,
} from '@slt/services';
import { BillTypeEnum, BillBusinessType, type RawValue } from '@slt/utils';
import dayjs from 'dayjs';
import { useMemo } from 'react';
import { BottomView } from '../bottomView/BottomView';
import {
  defaultBillStatusList,
  getSearchColumns,
  getTableColumns,
  summaryData,
} from './columns';
import { useProcurementReturnList } from './useProcurementReturnList';
import { ExportOrder, UpdateRemark } from '@/components/biz';
import { useReceiptDetail } from '../bottomView/components/receiptDetail/useReceiptDetail';
import { usePurchaseBillDetailGoodsColumns } from '@/hooks/bizHooks';
import { authIdsMap } from '@/constants/authIds';

const ProcurementReturnList = () => {
  const {
    form,
    tableRef,
    selectedRow,
    initialSearchValues,
    departmentOptions,
    refresh,
    queryParams = {},
    setRefresh,
    linkToProcurementReturnAdd,
    linkToProcurementReturnDetail,
    onReload,
    onRowClick,
    batchDeletePurchaseBill,
    beforeSearchData,
    beforeListData,
    cancelCloudWarehouseBill,
  } = useProcurementReturnList();

  const { expandColumn, ...receiptDetailProps } = useReceiptDetail({
    billId: selectedRow?.id,
    refresh,
  });

  const { basicColumns: detailColumns } = usePurchaseBillDetailGoodsColumns({
    billType: BillTypeEnum.采购退货单,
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

  const columns = useMemo(() => {
    return getTableColumns({
      tableRef,
      linkToProcurementReturnDetail,
      cancelCloudWarehouseBill,
    });
  }, [cancelCloudWarehouseBill, linkToProcurementReturnDetail, tableRef]);

  const toolbarLeft = useMemo(() => {
    return (
      <Space className="mx-xs">
        <Button
          authId="916"
          type="primary"
          onClick={linkToProcurementReturnAdd}
        >
          新增采购退货
        </Button>
        <BatchDropdown
          tableRef={tableRef}
          reload={onReload}
          deleteProps={{
            optName: '删除草稿',
            authId: '2097',
            tableId: 'procurementReturnList',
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
                authId: authIdsMap.purchaseReturnOrder.updateRemark,
                label: (
                  <UpdateRemark<BillPurchasePageQueryDTO>
                    tableRef={tableRef}
                    billType={BillTypeEnum.采购退货单}
                  />
                ),
              },
            ],
          }}
        />
      </Space>
    );
  }, [batchDeletePurchaseBill, linkToProcurementReturnAdd, onReload, tableRef]);

  const bottomView = useMemo(() => {
    const { id = '' } = selectedRow || {};
    return (
      <BottomView
        billId={id}
        detailColumns={detailColumns}
        {...receiptDetailProps}
      />
    );
  }, [selectedRow, detailColumns, receiptDetailProps]);

  return (
    <Flex className="h-full w-full">
      <BizTable
        requestConfig={{
          extraParams: {
            billType: BillTypeEnum.采购退货单,
          },
          onRequestFinally: () => setRefresh([]),
          api: billPurchasePageQuery(),
          beforeData: {
            beforeSearchData,
            beforeListData,
            beforeLabelInValueKeys: ['skuIdList'],
          },
        }}
        search={{ ...search, form }}
        table={{
          id: 'procurementReturnList',
          columns,
          tableRef,
          rowKey: 'id',
          wrapperClassName: 'px-sm',
          rowSelection: {
            type: 'checkbox',
            columnWidth: 42,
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
        summaryApi={billPurchaseBillTotalDataService}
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
                tableId="procurementReturnList"
                detailTableId="procurementReturnGoodsList"
                authId="2184"
                exportType={ExportBusinessType.采购退货单导出}
                theme="单据"
                idListKey="billIdList"
                showReceiptInfo={false}
                tableRef={tableRef}
                listColumns={columns}
                detailColumns={detailColumns}
                queryParams={queryParams}
              />
            </Flex>
          ),
        }}
        bottomView={bottomView}
      />
    </Flex>
  );
};

export default ProcurementReturnList;
