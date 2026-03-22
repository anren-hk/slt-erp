import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import { Button, Flex, Space, useDesignToken } from '@slt/base-ui';
import { BizTable } from '@slt/biz-ui';
import { stockSyncList } from '@slt/services';
import { useMemo } from 'react';
import { OrderContextProvider } from '../context/PageContext';
import { useOrderList } from './hooks/useOrderList';
import ManualSyncStock from './components/manualSyncStock/index';
import BatchUpdateSyncSetting from './components/batchUpdateSyncSetting/index';
import { getColumns, getSearchColumns } from './columns/columns';

const OrderList = () => {
  const { openTab } = useOpenTab();
  const token = useDesignToken();
  const {
    form,
    tableRef,
    orderEnums,
    queryParams,
    beforeSearchData,
    beforeListData,
    onReload,
    getCheckedRows,
    totalNumber,
  } = useOrderList();

  const values = useMemo(() => {
    return {
      tableRef,
      form,
      orderEnums,
      onReload,
      getCheckedRows,
    };
  }, [form, getCheckedRows, onReload, orderEnums, tableRef]);

  const toolbarLeft = useMemo(() => {
    return (
      <Space className="mx-xs">
        <Button
          type="primary"
          authId="990"
          onClick={() => {
            openTab(routerMap.inventorySyncRules.route);
          }}
        >
          同步规则设置
        </Button>
        <ManualSyncStock getCheckedRows={getCheckedRows} onReload={onReload} />
        <BatchUpdateSyncSetting
          getCheckedRows={getCheckedRows}
          onReload={onReload}
          total={totalNumber}
          queryParams={queryParams}
        />
      </Space>
    );
  }, [getCheckedRows, onReload, totalNumber, queryParams, openTab]);

  const searchColumns = useMemo(() => getSearchColumns(), []);

  const columns = useMemo(() => {
    return getColumns({ onReload, openTab });
  }, [onReload, openTab]);

  return (
    <OrderContextProvider value={values}>
      <Flex
        style={{ backgroundColor: token.colorBgContainer }}
        className="h-full w-full"
      >
        <BizTable
          requestConfig={{
            api: stockSyncList(),
            beforeData: {
              beforeListData,
              beforeSearchData,
            },
            needHandleBatchQuery: false,
          }}
          search={{
            searchColumns,
            form,
            layout: 'vertical',
          }}
          toolbar={{
            left: toolbarLeft,
          }}
          table={{
            id: 'inventorySyncList',
            rowKey: 'onlyId',
            tableRef: tableRef,
            columns,
            rowSelection: {
              type: 'checkbox',
            },
            pagination: {
              defaultPageSize: 200,
            },
          }}
          tableWrapperClassName="mx-xs"
        />
      </Flex>
    </OrderContextProvider>
  );
};

export default OrderList;
