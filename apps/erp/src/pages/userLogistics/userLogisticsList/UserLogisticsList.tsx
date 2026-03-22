import { AddLogistics } from '@/components/biz';
import { Flex, Space } from '@slt/base-ui';
import { BatchDropdown, BizTable } from '@slt/biz-ui';
import { tmsUserLogisticsListApi } from '@slt/services';
import type { RawValue } from '@slt/utils';
import { useCallback, useMemo } from 'react';
import WaybillList from '../waybillList/WaybillList';
import { getColumns, getSearchColumns } from './columns';
import { useUserLogisticsList } from './useUserLogisticsList';

const UserLogisticsList = () => {
  const {
    waybillListRef,
    tableRef,
    selectedRow,
    beforeListData,
    onEnable,
    onReload,
    onWaybillListReload,
    onBatchEnable,
    onRowClick,
  } = useUserLogisticsList();

  const search = useMemo(() => {
    return {
      searchColumns: getSearchColumns(),
    };
  }, []);

  const columns = useMemo(() => {
    return getColumns({ onEnable, onReload, onWaybillListReload });
  }, [onEnable, onReload, onWaybillListReload]);

  const batchResultColumns = useCallback(
    () => [
      {
        title: '失败数据',
        dataIndex: 'name',
        key: 'name',
      },
      {
        title: '失败原因',
        dataIndex: 'failReason',
        key: 'failReason',
      },
    ],
    [],
  );

  const toolbarLeft = useMemo(() => {
    return (
      <Space>
        <AddLogistics onReload={onReload} authId="179" />
        <BatchDropdown
          tableRef={tableRef}
          reload={onReload}
          enableProps={{
            batchResult: true,
            tableId: '1731554504',
            getTableColumns: batchResultColumns,
            onConfirm: (ids: RawValue[]) =>
              onBatchEnable({
                ids,
                enable: true,
              }),
          }}
          disableProps={{
            batchResult: true,
            tableId: '1731554509',
            getTableColumns: batchResultColumns,
            onConfirm: (ids: RawValue[]) =>
              onBatchEnable({
                ids,
                enable: false,
              }),
          }}
        />
      </Space>
    );
  }, [batchResultColumns, onBatchEnable, onReload, tableRef]);

  const bottomView = useMemo(() => {
    const { id, logisticsResourceNo } = selectedRow || {};
    return (
      <WaybillList
        userLogisticsId={id}
        logisticsResourceNo={logisticsResourceNo}
        ref={waybillListRef}
      />
    );
  }, [selectedRow, waybillListRef]);

  return (
    <Flex vertical className="h-full w-full">
      <BizTable
        requestConfig={{
          api: {
            url: tmsUserLogisticsListApi,
          },
          beforeData: {
            beforeListData,
          },
        }}
        search={search}
        table={{
          id: 'logisticsList',
          columns,
          tableRef,
          rowKey: 'id',
          wrapperClassName: 'px-sm',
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
        toolbar={{ left: toolbarLeft }}
        bottomView={bottomView}
      />
    </Flex>
  );
};

export default UserLogisticsList;
