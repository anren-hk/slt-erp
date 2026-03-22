import { Flex, useDesignToken } from '@slt/base-ui';
import { BizTable } from '@slt/biz-ui';
import { stockSyncLogListQuery } from '@slt/services';
import { useMemo } from 'react';
import { OrderContextProvider } from '../context/PageContext';
import { useInventorySyncLog } from './hooks/useInventorySyncLog';
import { getColumns, getSearchColumns } from './columns';

const OrderList = () => {
  const token = useDesignToken();
  const { form, tableRef, onReload, beforeSearchData } = useInventorySyncLog();

  const searchColumns = useMemo(() => getSearchColumns(), []);
  const columns = useMemo(() => getColumns(), []);

  const values = useMemo(() => {
    return {
      tableRef,
      form,
      onReload,
    };
  }, [form, onReload, tableRef]);

  return (
    <OrderContextProvider value={values}>
      <Flex
        style={{ backgroundColor: token.colorBgContainer }}
        className="h-full w-full"
      >
        <BizTable
          requestConfig={{
            api: stockSyncLogListQuery(),
            beforeData: {
              beforeSearchData,
            },
            needHandleBatchQuery: false,
          }}
          search={{
            searchColumns,
            form,
            layout: 'vertical',
          }}
          table={{
            id: 'inventorySyncLog',
            rowKey: 'id',
            tableRef,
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
