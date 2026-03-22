import { useMemo } from 'react';
import { Button, Flex, Space } from '@slt/base-ui';
import { BatchDropdown, BizTable, ExportBusinessType } from '@slt/biz-ui';
import {
  billSaleBillTotalDataService,
  billSalePageQuery,
  type BillSalePageQueryDTO,
} from '@slt/services';
import { useSalesReturnedList } from './useSalesReturnedList';
import { getColumns, getSearchColumns, summaryData } from './columns';
import { BottomView } from '../bottomView/BottomView';
import type { BillBusinessType } from '@slt/utils';
import { BillTypeEnum, type RawValue } from '@slt/utils';
import dayjs from 'dayjs';
import { formatDateAndTime } from '@slt/base-utils';
import { ExportOrder, UpdateRemark } from '@/components/biz';
import { useReceiptDetail } from '../bottomView/components/receiptDetail/useReceiptDetail';
import { useSalesBillDetailGoodsColumns } from '@/hooks/bizHooks';
import { receiverInfoColumns } from '../constants';
import { authIdsMap } from '@/constants/authIds';

const SalesReturnedList = () => {
  const {
    form,
    tableRef,
    selectedRow,
    initialSearchValues,
    departmentOptions,
    refresh,
    queryParams = {},
    setRefresh,
    linkToSalesReturnedAdd,
    linkToSalesReturnDetail,
    onReload,
    onRowClick,
    batchDeleteSaleBill,
    beforeSearchData,
    beforeListData,
  } = useSalesReturnedList();

  const { expandColumn, ...receiptDetailProps } = useReceiptDetail({
    billId: selectedRow?.id,
    refresh,
  });

  const { basicColumns: detailColumns } = useSalesBillDetailGoodsColumns({
    billType: BillTypeEnum.销售退货单,
    businessType: selectedRow?.businessType as BillBusinessType,
    supplierName: selectedRow?.supplierName,
    expandColumn,
  });

  const search = useMemo(() => {
    return {
      searchColumns: getSearchColumns({ departmentOptions }),
      enableQuerySettings: true,
      initialValues: {
        ...{
          ...initialSearchValues,
          no: initialSearchValues?.billNo ? initialSearchValues?.billNo : '',
        },
        billDateTimeStart: formatDateAndTime(
          dayjs().startOf('day').subtract(6, 'd'),
        ),
        billDateTimeEnd: formatDateAndTime(dayjs().endOf('day')),
      },
    };
  }, [departmentOptions, initialSearchValues]);
  const columns = useMemo(() => {
    return getColumns({ tableRef, linkToSalesReturnDetail });
  }, [linkToSalesReturnDetail, tableRef]);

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

  const toolbarLeft = useMemo(() => {
    return (
      <Space>
        <Button type="primary" authId="883" onClick={linkToSalesReturnedAdd}>
          新增退货单
        </Button>
        <BatchDropdown
          tableRef={tableRef}
          reload={onReload}
          deleteProps={{
            tableId: 'salesReturnedDropdown1743563320117',
            authId: '886',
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
          customItems={{
            before: [
              {
                key: 'updateRemark',
                authId: authIdsMap.salesReturnedManagement.updateRemark,
                label: (
                  <UpdateRemark<BillSalePageQueryDTO>
                    tableRef={tableRef}
                    billType={BillTypeEnum.销售退货单}
                  />
                ),
              },
            ],
          }}
        />
      </Space>
    );
  }, [linkToSalesReturnedAdd, batchDeleteSaleBill, onReload, tableRef]);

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
          id: 'salesReturnedList1743563289208',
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
                onRowClick(record as BillSalePageQueryDTO);
              },
            };
          },
        }}
        summaryApi={billSaleBillTotalDataService}
        summaryData={summaryData}
        toolbar={{
          left: toolbarLeft,
          right: (
            <Flex className="mr-sm">
              <ExportOrder
                tableId="salesReturnedList1743563289208"
                detailTableId="salesReturnedManagementGoodsList"
                authId="2186"
                showReceiptInfo
                exportType={ExportBusinessType.销售退货单导出}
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

export default SalesReturnedList;
