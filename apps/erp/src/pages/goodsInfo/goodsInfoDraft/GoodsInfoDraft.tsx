import { Button, Flex, message } from '@slt/base-ui';
import type { QueryFormListItem } from '@slt/biz-ui';
import { BizTable, OperationConfirm } from '@slt/biz-ui';
import { listGoodsSpuDraftUrl } from '@slt/services';
import { useCallback, useMemo } from 'react';
import { useColumns } from './useColumns';
import { useTabRefresh } from '@/hooks/useTabRefresh';

const GoodsInfoDraft = () => {
  const { columns, searchColumns, tableRef, onDelete } = useColumns();

  const onBatchDelete = useCallback(async () => {
    const selectedRowKeys = tableRef.current?.getSelectedRows().selectedRowKeys;
    return await onDelete(selectedRowKeys as string[]);
  }, [onDelete, tableRef]);

  useTabRefresh({
    refreshFunc: () => {
      tableRef.current?.reload();
    },
  });

  const leftToolbar = useMemo(() => {
    return (
      <OperationConfirm
        batchResult={false}
        successMsg="删除成功"
        modalProps={{
          title: '提示',
          content: '是否确认删除所选数据',
          type: 'info',
        }}
        onConfirm={onBatchDelete}
      >
        {(onClick) => {
          const onOpenModalWithSelected = () => {
            const selectedRowKeys =
              tableRef.current?.getSelectedRows().selectedRowKeys;
            if (selectedRowKeys?.length) {
              onClick();
            } else {
              message.info('请先勾选数据');
            }
          };
          return (
            <Button authId="65" onClick={onOpenModalWithSelected}>
              批量删除
            </Button>
          );
        }}
      </OperationConfirm>
    );
  }, [onBatchDelete, tableRef]);

  return (
    <Flex vertical className="h-full">
      <BizTable
        table={{
          id: 'goodInfoDraft',
          tableRef,
          rowKey: 'id',
          rowSelection: {
            type: 'checkbox',
            fixed: 'left',
          },
          wrapperClassName: 'px-[12px]',
          columns,
        }}
        requestConfig={{
          api: {
            url: listGoodsSpuDraftUrl,
          },
        }}
        toolbar={{
          left: leftToolbar,
        }}
        search={{
          searchColumns: searchColumns as QueryFormListItem[],
          rootClassName: 'px-[12px]',
        }}
      />
    </Flex>
  );
};

export default GoodsInfoDraft;
