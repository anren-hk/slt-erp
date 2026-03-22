import { Button, msgSuccess, msgWarn, Space } from '@slt/base-ui';
import { BizTable } from '@slt/biz-ui';
import {
  hubQimenRecordBatchManualHandling,
  hubQimenRecordListByPage,
} from '@slt/services';
import { useCallback } from 'react';
import { useQimenLogScreen } from './useQimenLogScreen';
import { useTabRefresh } from '@/hooks/useTabRefresh';
import { EnableNumberEnum } from '@slt/utils';
import { useMutation } from '@slt/net-query';
import { useNavigateTabSearchParams } from '@/hooks/bizHooks';

const QimenLogScreen = () => {
  const { tableRef, form, tabSearch } = useNavigateTabSearchParams();

  const { mutate: batchManualHandling, isMutating } = useMutation(
    hubQimenRecordBatchManualHandling,
  );

  useTabRefresh({
    refreshFunc: () => {
      tableRef.current?.reload();
    },
  });

  const reloadTable = useCallback(() => {
    tableRef.current?.reload();
  }, [tableRef]);

  const handleBatchMark = useCallback(async () => {
    const selectedRowKeys = tableRef.current?.getSelectedRows().selectedRowKeys;
    if (selectedRowKeys?.length) {
      const res = await batchManualHandling({ ids: selectedRowKeys.join(',') });
      if (res.success) {
        msgSuccess('批量标记成功');
        reloadTable();
      }
    } else {
      msgWarn('请先勾选数据');
    }
  }, [batchManualHandling, reloadTable, tableRef]);

  const { searchColumns, tableColumns } = useQimenLogScreen(reloadTable);

  return (
    <BizTable
      manualRequest={!!tabSearch}
      requestConfig={{
        api: hubQimenRecordListByPage(),
      }}
      table={{
        tableRef,
        rowKey: 'id',
        id: 'qimenLogScreen',
        columns: tableColumns,
        rowSelection: { type: 'checkbox' },
        wrapperClassName: 'px-sm',
      }}
      toolbar={{
        left: (
          <Space>
            {/* <Button type="primary">重试</Button> */}
            <Button
              type="primary"
              loading={isMutating}
              authId="873"
              onClick={handleBatchMark}
            >
              标记已处理
            </Button>
          </Space>
        ),
      }}
      showRowIndex
      search={{
        searchColumns,
        initialValues: {
          enable: EnableNumberEnum.启用,
        },
        form,
      }}
    />
  );
};

export default QimenLogScreen;
