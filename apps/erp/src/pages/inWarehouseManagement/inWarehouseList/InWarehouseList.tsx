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
import { BillTypeEnum, type RawValue, BillBusinessType } from '@slt/utils';
import dayjs from 'dayjs';
import { useMemo } from 'react';
import { BottomView } from '../bottomView/BottomView';
import { getColumns, getSearchColumns, summaryData } from './columns';
import { useInWarehouseList } from './useInWarehouseList';
import { ExportOrder, UpdateRemark } from '@/components/biz';
import { useReceiptDetail } from '../bottomView/components/receiptDetail/useReceiptDetail';
import { usePurchaseBillDetailGoodsColumns } from '@/hooks/bizHooks';
import { useOpenTab } from '@/hooks/useOpenTab';
import { authIdsMap } from '@/constants/authIds';

const InWarehouseList = () => {
  const {
    form,
    purchaseData,
    tableRef,
    selectedRow,
    initialSearchValues,
    departmentOptions,
    refresh,
    queryParams = {},
    setRefresh,
    linkToInWarehouseAdd,
    linkToInWarehouseDetail,
    onReload,
    onRowClick,
    batchDeletePurchaseBill,
    beforeSearchData,
    beforeListData,
  } = useInWarehouseList();
  const { openTab } = useOpenTab();
  const { expandColumn, ...receiptDetailProps } = useReceiptDetail({
    billId: selectedRow?.id,
    refresh,
  });

  const { basicColumns: detailColumns } = usePurchaseBillDetailGoodsColumns({
    billType: BillTypeEnum.采购入库单,
    expandColumn,
  });

  const search = useMemo(() => {
    return {
      searchColumns: getSearchColumns({
        departmentOptions,
        purchaseData,
      }),
      enableQuerySettings: true,
      initialValues: {
        ...initialSearchValues,
        billDateTimeStart: formatDateAndTime(
          dayjs().startOf('day').subtract(6, 'd'),
        ),
        billDateTimeEnd: formatDateAndTime(dayjs().endOf('day')),
      },
    };
  }, [departmentOptions, initialSearchValues, purchaseData]);

  const columns = useMemo(() => {
    return getColumns({
      tableRef,
      linkToInWarehouseDetail,
      purchaseData,
      openTab,
    });
  }, [linkToInWarehouseDetail, tableRef, purchaseData]);

  const toolbarLeft = useMemo(() => {
    return (
      <Space className="mx-xs">
        <Button type="primary" onClick={linkToInWarehouseAdd} authId="743">
          新增入库单
        </Button>
        <BatchDropdown
          tableRef={tableRef}
          reload={onReload}
          deleteProps={{
            authId: '745',
            tableId: 'inWarehouseList',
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
                authId: authIdsMap.purchaseInWareHouseOrder.updateRemark,
                label: (
                  <UpdateRemark<BillPurchasePageQueryDTO>
                    tableRef={tableRef}
                    billType={BillTypeEnum.采购订单}
                  />
                ),
              },
            ],
          }}
        />
      </Space>
    );
  }, [batchDeletePurchaseBill, linkToInWarehouseAdd, onReload, tableRef]);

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
            billType: BillTypeEnum.采购入库单,
          },
          onRequestFinally: () => setRefresh(!refresh),
          api: billPurchasePageQuery(),
          beforeData: {
            beforeSearchData,
            beforeListData,
            beforeLabelInValueKeys: ['skuIdList'],
          },
        }}
        search={{ ...search, form }}
        table={{
          id: 'inWarehouseList',
          columns,
          tableRef,
          rowKey: 'id',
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
                tableId="inWarehouseList"
                detailTableId="inWarehouseGoodsList"
                authId="2183"
                exportType={ExportBusinessType.采购入库单导出}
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
        tableWrapperClassName="mx-xs"
      />
    </Flex>
  );
};

export default InWarehouseList;
