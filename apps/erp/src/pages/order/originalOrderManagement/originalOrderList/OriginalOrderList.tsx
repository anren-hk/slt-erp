import { useMemo } from 'react';
import { BizTable, ExportBusinessType } from '@slt/biz-ui';
import { Flex, Space } from '@slt/base-ui';
import { useOriginalOrderList } from '../hooks/useOriginalOrderList';
import { OriginalOrderContextProvider } from '../context/PageContext';
import { BottomView } from '../bottomView/BottomView';
import {
  omsMallOrderListPage,
  omsMallOrderTotalDataService,
  type MallOrderListPageResult,
} from '@slt/services';
import { TransferOrder } from './components/transferOrder/TransferOrder';
import { DownloadOrderModal } from '../../components/downloadOrderModal/DownloadOrderModal';
import { summaryData } from './columns';
import { TransferOrderConfigModal } from './components/transferOrderConfigModal/TransferOrderConfigModal';
import { ExportOrder } from '@/components/biz';
import type { QueryFormValues } from '../types';

const OriginalOrderList = () => {
  const {
    searchColumns,
    columns,
    form,
    tableRef,
    queryParams,
    selectedRow,
    detailColumns,
    beforeSearchData,
    beforeListData,
    onRowClick,
    onReload,
    getCheckedRows,
  } = useOriginalOrderList();

  const values = useMemo(() => {
    return {
      tableRef,
      form,
      selectedRow,
      onReload,
      getCheckedRows,
    };
  }, [form, getCheckedRows, onReload, selectedRow, tableRef]);

  const toolbarLeft = useMemo(() => {
    return (
      <Space className="mx-xs">
        <DownloadOrderModal type="originOrder" authId="748" />
        <TransferOrder />
      </Space>
    );
  }, []);

  const toolbarRight = useMemo(() => {
    return (
      <Flex className="ml-xs" align="center">
        <TransferOrderConfigModal />
        <Flex className="px-xs">
          <ExportOrder
            tableId="originalOrder"
            detailTableId="originalOrderGoodsList"
            authId="2117"
            showReceiptInfo
            exportType={ExportBusinessType.原始订单导出}
            theme="订单"
            idListKey="mallOrderIdIdList"
            tableRef={tableRef}
            showExportConfig={false}
            listColumns={columns}
            detailColumns={detailColumns}
            queryParams={queryParams}
          />
        </Flex>
      </Flex>
    );
  }, [tableRef, columns, queryParams, detailColumns]);

  return (
    <OriginalOrderContextProvider value={values}>
      <Flex className="h-full w-full overflow-y-auto bg-white">
        <BizTable<MallOrderListPageResult, QueryFormValues>
          requestConfig={{
            needHandleBatchQuery: false,
            api: omsMallOrderListPage(),
            beforeData: {
              beforeListData,
              beforeSearchData,
            },
          }}
          search={{
            searchColumns,
            form,
            layout: 'vertical',
          }}
          toolbar={{
            left: toolbarLeft,
            right: toolbarRight,
          }}
          table={{
            id: 'originalOrder',
            rowKey: 'id',
            tableRef,
            columns,
            autoRowClickStyle: true,
            onRow: (record) => {
              return {
                onClick: () => {
                  onRowClick(record);
                },
              };
            },
            rowSelection: {
              type: 'checkbox',
              columnWidth: 42,
            },
            pagination: {
              defaultPageSize: 200,
              showQuickJumper: false,
              simple: { readOnly: true },
            },
            virtual: true,
          }}
          summaryApi={omsMallOrderTotalDataService}
          summaryData={summaryData}
          bottomView={<BottomView goodsInfoProps={{ detailColumns }} />}
          tableWrapperClassName="mx-xs"
        />
      </Flex>
    </OriginalOrderContextProvider>
  );
};

export default OriginalOrderList;
