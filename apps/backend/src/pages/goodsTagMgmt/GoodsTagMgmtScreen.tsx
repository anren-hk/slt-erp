import { Flex } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import type { BizTableRef } from '@slt/biz-ui';
import { BatchDropdown, BizTable } from '@slt/biz-ui';
import { useMutation } from '@slt/net-query';
import {
  basicTagBatchDelete,
  basicTagBatchEnable,
  basicTagListByPageUrl,
  basicTagSave,
  BasicTagType,
} from '@slt/services';
import type { ReactElement } from 'react';
import { useMemo, useRef } from 'react';
import { twMerge } from 'tailwind-merge';
import { AddModal } from './AddModal';
import { deleleModalContent, getTableColumns, searchConfigs } from './columns';

/**
 * @description 商品官方标签管理页面
 * @author anye
 * @date 2024-11-01
 */
const GoodsTagMgmtScreen = () => {
  const tableRef = useRef<BizTableRef<CommonRecord>>(null);

  const { mutate: mutateTagBatchEnable } = useMutation(basicTagBatchEnable);

  const { mutate: mutateTagBatchDelete } = useMutation(basicTagBatchDelete);

  const { mutate: mutateTagSave } = useMutation(basicTagSave);

  const reload = async () => {
    await tableRef.current?.reload();
  };

  const tableColumns = useMemo(() => {
    return getTableColumns({ reload, mutateTagBatchDelete, mutateTagSave });
  }, [mutateTagBatchDelete, mutateTagSave]);

  const leftToolbar = useMemo((): ReactElement => {
    return (
      <Flex vertical={false} gap={8}>
        <AddModal reload={reload} mutateTagSave={mutateTagSave} />
        <BatchDropdown
          tableRef={tableRef}
          enableProps={{
            batchResult: false,
            onConfirm: (ids) => {
              return mutateTagBatchEnable({ ids: ids.join(','), isEnable: 1 });
            },
          }}
          disableProps={{
            batchResult: false,
            onConfirm: (ids) => {
              return mutateTagBatchEnable({ ids: ids.join(','), isEnable: 0 });
            },
          }}
          deleteProps={{
            batchResult: false,
            content: deleleModalContent,
            onConfirm: (ids) => {
              return mutateTagBatchDelete({ ids: ids.join(',') });
            },
          }}
          reload={reload}
        />
      </Flex>
    );
  }, [mutateTagBatchDelete, mutateTagBatchEnable, mutateTagSave]);

  return (
    <BizTable
      table={{
        wrapperClassName: twMerge('px-sm'),
        id: '1730449660',
        columns: tableColumns,
        tableRef,
        rowKey: 'id',
        rowSelection: { type: 'checkbox' },
      }}
      toolbar={{ left: leftToolbar }}
      search={{ searchColumns: searchConfigs }}
      requestConfig={{
        api: { url: basicTagListByPageUrl },
        extraParams: { tagType: BasicTagType['官方标签'] },
      }}
    />
  );
};

export default GoodsTagMgmtScreen;
