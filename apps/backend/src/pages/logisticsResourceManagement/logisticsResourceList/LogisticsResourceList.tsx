import { Flex, Space, useDesignToken } from '@slt/base-ui';
import { BatchDropdown, BizTable } from '@slt/biz-ui';
import { logisticsResourcesListApi } from '@slt/services';
import type { RawValue } from '@slt/utils';
import { useMemo } from 'react';
import { CodeTableList } from '../codeTableList/CodeTableList';
import { expressTableId } from '../constants';
import { getColumns, getSearchColumns } from './columns';
import { AddLogisticsResource } from './components/addLogisticsResource/AddLogisticsResource';
import { useLogisticsResourceList } from './useLogisticsResourceList';

const LogisticsResourceList = () => {
  const token = useDesignToken();
  const {
    expressTableRef,
    selectedRow,
    beforeListData,
    onEnable,
    onBatchEnable,
    onReload,
    onRowClick,
  } = useLogisticsResourceList();

  const columns = useMemo(() => {
    return getColumns({ onEnable, onReload });
  }, [onEnable, onReload]);

  const search = useMemo(() => {
    return {
      searchColumns: getSearchColumns(),
      initialValues: { enable: '1' },
    };
  }, []);

  const toolbarLeft = useMemo(() => {
    return (
      <Space>
        <AddLogisticsResource onReload={onReload} authId="242" />
        <BatchDropdown
          tableRef={expressTableRef}
          reload={onReload}
          enableProps={{
            authId: '244',
            batchResult: true,
            tableId: '1731554146',
            onConfirm: (idList: RawValue[]) =>
              onBatchEnable({
                idList,
                enable: 1,
              }),
          }}
          disableProps={{
            authId: '245',
            batchResult: true,
            tableId: '1731554182',
            onConfirm: (idList: RawValue[]) =>
              onBatchEnable({
                idList,
                enable: 0,
              }),
          }}
        />
      </Space>
    );
  }, [expressTableRef, onBatchEnable, onReload]);

  const bottomView = useMemo(() => {
    const { id = '' } = selectedRow || {};
    return <CodeTableList logisticsResourcesId={id} />;
  }, [selectedRow]);

  return (
    <Flex
      vertical
      style={{ backgroundColor: token.colorBgContainer }}
      className="h-full px-sm"
    >
      <BizTable
        requestConfig={{
          api: {
            url: logisticsResourcesListApi,
          },
          beforeData: {
            beforeListData,
          },
        }}
        search={search}
        toolbar={{
          left: toolbarLeft,
        }}
        table={{
          id: expressTableId,
          tableRef: expressTableRef,
          columns,
          rowKey: 'id',
          autoRowClickStyle: true,
          onRow: (record, idx) => {
            return {
              onClick: () => {
                onRowClick(record);
              },
            };
          },
          rowSelection: {
            type: 'checkbox',
          },
        }}
        bottomView={bottomView}
      />
    </Flex>
  );
};

export default LogisticsResourceList;
