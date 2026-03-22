import { Button, Flex, message, Space, Typography } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import { BizTable, type BizTableRef } from '@slt/biz-ui';

import {
  basicSpuReferencePageUpdateChange,
  basicSpuReferencePageUrl,
} from '@slt/services';
import { useCallback, useMemo, useRef } from 'react';
import { useColumns } from './hooks/useColumns';
import { useSearchColumns } from './hooks/useSearchColumns';
import { useMutation } from '@slt/net-query';
import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';

export enum ProductUpdateReferenceType {
  standardProductUpdate = 1,
  referenceStandardProducts = 2,
}

const StandardProductUpdate = () => {
  const tableRef = useRef<BizTableRef<CommonRecord>>(null);
  const { openTab } = useOpenTab();

  const reloadTable = useCallback(() => {
    tableRef.current?.reload();
  }, [tableRef]);

  const { mutate: mutateBasicSpuReferencePageUpdateChange } = useMutation(
    basicSpuReferencePageUpdateChange,
  );

  const handleSelectUpdate = useCallback(
    async (idList: string[]) => {
      const res = await mutateBasicSpuReferencePageUpdateChange({
        idList,
        changeAll: false,
        type: ProductUpdateReferenceType.standardProductUpdate,
      });
      if (res.success) {
        message.success('更新成功');
        reloadTable();
      }
    },
    [mutateBasicSpuReferencePageUpdateChange, reloadTable],
  );

  const handleBatchSelectUpdate = useCallback(() => {
    const selectedRowKeys =
      tableRef.current?.getSelectedRows()?.selectedRowKeys;
    if (selectedRowKeys?.length) {
      handleSelectUpdate(selectedRowKeys);
    } else {
      message.warning('请勾选商品');
    }
  }, [handleSelectUpdate]);

  const handleAllUpdate = useCallback(async () => {
    const res = await mutateBasicSpuReferencePageUpdateChange({
      idList: [],
      changeAll: true,
      type: ProductUpdateReferenceType.standardProductUpdate,
    });
    if (res.success) {
      message.success('更新成功');
      reloadTable();
    }
  }, [mutateBasicSpuReferencePageUpdateChange, reloadTable]);

  const handleToAutoUpdate = useCallback(() => {
    openTab(routerMap.systemConfiguration.route);
  }, [openTab]);

  const { columns } = useColumns();

  const { searchColumns } = useSearchColumns();

  const leftToolbar = useMemo(() => {
    return (
      <Space>
        <Button authId="713" onClick={handleBatchSelectUpdate}>
          选中更新
        </Button>
        <Button authId="713" onClick={handleAllUpdate}>
          全部更新
        </Button>
        <div>
          <Typography.Text type="secondary">
            注:以下图书类商品引用的图书标品有更新，操作更新成功后会用标品的更新内容来更新商品的图书属性字段；全部更新时有几分钟的延迟
            <Typography.Link
              className="ml-sm"
              onClick={handleToAutoUpdate}
              authId="2116"
            >
              去配置自动更新
            </Typography.Link>
          </Typography.Text>
        </div>
      </Space>
    );
  }, [handleBatchSelectUpdate, handleAllUpdate, handleToAutoUpdate]);

  return (
    <Flex vertical className="flex-1">
      <BizTable
        requestConfig={{
          api: {
            url: basicSpuReferencePageUrl,
          },
          extraParams: {
            type: ProductUpdateReferenceType.standardProductUpdate,
          },
        }}
        table={{
          id: '173345447680011',
          columns,
          tableRef,
          rowKey: 'id',
          rowSelection: {
            type: 'checkbox',
            fixed: 'left',
          },
          wrapperClassName: 'px-sm',
        }}
        search={{
          searchColumns,
        }}
        toolbar={{
          left: leftToolbar,
        }}
      />
    </Flex>
  );
};

export default StandardProductUpdate;
