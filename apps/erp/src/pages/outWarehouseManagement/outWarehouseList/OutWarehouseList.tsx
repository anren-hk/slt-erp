import { Button, Flex, Space } from '@slt/base-ui';
import { formatDateAndTime } from '@slt/base-utils';
import { BatchDropdown, BizTable, ExportBusinessType } from '@slt/biz-ui';
import {
  billSaleBillTotalDataService,
  billSalePageQuery,
  stockSaleBillPageQuery,
} from '@slt/services';
import type { BillBusinessType } from '@slt/utils';
import { BillTypeEnum, type RawValue } from '@slt/utils';
import dayjs from 'dayjs';
import { useMemo } from 'react';
import { BottomView } from '../bottomView/BottomView';
import { getColumns, getSearchColumns, summaryData } from './columns';
import { useOutWarehouseList } from './useOutWarehouseList';
import {
  ExportOrder,
  ModifyExpirationTimeModal,
  UpdateRemark,
} from '@/components/biz';
import { useReceiptDetail } from '../bottomView/components/receiptDetail/useReceiptDetail';
import { useSalesBillDetailGoodsColumns } from '@/hooks/bizHooks';
import { receiverInfoColumns } from '../constants';
import { authIdsMap } from '@/constants/authIds';

const OutWarehouseList = () => {
  const {
    form,
    tableRef,
    selectedRow,
    initialSearchValues,
    refresh,
    purchaseData,
    queryParams = {},
    setRefresh,
    linkToOutWarehouseAdd,
    linkToOutWarehouseDetail,
    onReload,
    onRowClick,
    batchDeleteSaleBill,
    beforeSearchData,
    beforeListData,
  } = useOutWarehouseList();

  const { expandColumn, ...receiptDetailProps } = useReceiptDetail({
    billId: selectedRow?.id,
    refresh,
  });

  const { basicColumns: detailColumns } = useSalesBillDetailGoodsColumns({
    billType: BillTypeEnum.销售出库单,
    businessType: selectedRow?.businessType as BillBusinessType,
    supplierName: selectedRow?.supplierName,
    expandColumn,
  });

  const search = useMemo(() => {
    return {
      searchColumns: getSearchColumns(!!purchaseData?.printCoordination),
      enableQuerySettings: true,
      initialValues: {
        ...initialSearchValues,
        billDateTimeStart: formatDateAndTime(
          dayjs().startOf('day').subtract(6, 'd'),
        ),
        billDateTimeEnd: formatDateAndTime(dayjs().endOf('day')),
      },
    };
  }, [initialSearchValues, purchaseData?.printCoordination]);

  const columns = useMemo(() => {
    return getColumns({ tableRef, linkToOutWarehouseDetail });
  }, [linkToOutWarehouseDetail, tableRef]);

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

  const customItems = useMemo(() => {
    return [
      {
        key: 'tag',
        authId: '785',
        label: (
          <ModifyExpirationTimeModal
            tableRef={tableRef}
            updateFunc={stockSaleBillPageQuery}
          />
        ),
      },
      {
        key: 'updateRemark',
        authId: authIdsMap.outWarehouseManagement.updateRemark,
        label: (
          <UpdateRemark<any>
            tableRef={tableRef}
            billType={BillTypeEnum.销售出库单}
          />
        ),
      },
    ];
  }, [tableRef]);

  const toolbarLeft = useMemo(() => {
    return (
      <Space>
        <Button type="primary" onClick={linkToOutWarehouseAdd} authId="784">
          新增出库单
        </Button>
        <BatchDropdown
          tableRef={tableRef}
          reload={onReload}
          customItems={{ after: customItems }}
          deleteProps={{
            authId: '786',
            tableId: 'outWarehouseList',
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
              return batchDeleteSaleBill({ ids: ids.join(',') });
            },
          }}
        />
      </Space>
    );
  }, [
    tableRef,
    customItems,
    onReload,
    batchDeleteSaleBill,
    linkToOutWarehouseAdd,
  ]);

  return (
    <Flex className="h-full w-full">
      <BizTable
        requestConfig={{
          api: billSalePageQuery(),
          beforeData: {
            beforeSearchData,
            beforeListData,
            beforeLabelInValueKeys: ['skuIdList'],
          },
          onRequestFinally: () => setRefresh(!refresh),
        }}
        search={{ ...search, form }}
        table={{
          id: 'outWarehouseList1743563253954',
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
          pagination: {
            showQuickJumper: false,
            simple: { readOnly: true },
          },
        }}
        summaryApi={billSaleBillTotalDataService}
        summaryData={summaryData}
        toolbar={{
          left: toolbarLeft,
          right: (
            <Flex className="mr-sm">
              <ExportOrder
                tableId="outWarehouseList1743563253954"
                detailTableId="outWarehouseManagementGoodsList"
                authId="2185"
                showReceiptInfo
                exportType={ExportBusinessType.销售出库单导出}
                theme="单据"
                idListKey="billIdList"
                tableRef={tableRef}
                listColumns={columns}
                detailColumns={detailColumns}
                queryParams={queryParams}
                receiverInfoColumns={receiverInfoColumns}
              />
            </Flex>
          ),
        }}
        bottomView={bottomView}
      />
    </Flex>
  );
};

export default OutWarehouseList;
