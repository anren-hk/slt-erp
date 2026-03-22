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
import { ProductUpdateReferenceType } from '../standardProductUpdate/StandardProductUpdate';
import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';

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
        type: ProductUpdateReferenceType.referenceStandardProducts,
      });
      if (res.success) {
        message.success('引用成功');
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
      type: ProductUpdateReferenceType.referenceStandardProducts,
    });
    if (res.success) {
      message.success('引用成功');
      reloadTable();
    }
  }, [mutateBasicSpuReferencePageUpdateChange, reloadTable]);

  const handleToAutoReference = useCallback(() => {
    openTab(routerMap.systemConfiguration.route);
  }, [openTab]);

  const { columns } = useColumns();

  const { searchColumns } = useSearchColumns();

  const leftToolbar = useMemo(() => {
    return (
      <Space>
        <Button authId="713" onClick={handleBatchSelectUpdate}>
          选中引用
        </Button>
        <Button authId="713" onClick={handleAllUpdate}>
          全部引用
        </Button>
        <div>
          <Typography.Text type="secondary">
            注:以下准图书类商品发现有可引用的书链通官方标品，操作引用成功后会用标品的内容更新商品的图书属性字段，并更改商品类型为图书类；全部引用时有几分钟的延迟
            <Typography.Link
              className="ml-sm"
              onClick={handleToAutoReference}
              authId="2116"
            >
              去配置自动引用
            </Typography.Link>
          </Typography.Text>
        </div>
      </Space>
    );
  }, [handleBatchSelectUpdate, handleAllUpdate, handleToAutoReference]);

  return (
    <Flex vertical className="flex-1">
      <BizTable
        requestConfig={{
          api: {
            url: basicSpuReferencePageUrl,
          },
          extraParams: {
            type: ProductUpdateReferenceType.referenceStandardProducts,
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
