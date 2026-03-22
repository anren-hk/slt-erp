import type { TreeDataNodeWithParents } from '@slt/base-ui';
import { Flex, message, Typography } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import type { BizTableRef } from '@slt/biz-ui';
import { BatchDropdown, batchOperationConfirm, BizTable } from '@slt/biz-ui';
import { useMutation, useQuery } from '@slt/net-query';
import {
  basicGoodsCategoryBatchDelete,
  basicGoodsCategoryBatchDisable,
  basicGoodsCategoryDelete,
  bossGoodsCategoryBatchEnable,
  bossGoodsCategoryCreate,
  bossGoodsCategoryPageQueryUrl,
  bossGoodsCategoryQueryTree,
  bossGoodsCategoryUpdate,
  OfficialGoodsType,
} from '@slt/services';
import type { Key, ReactElement } from 'react';
import { useCallback, useMemo, useRef, useState } from 'react';
import { twMerge } from 'tailwind-merge';
import { AddModal } from './AddModal';
import { getTableColumns, searchConfigs } from './columns';

/**
 * @description 官方类目管理
 * @author anye
 * @date 2024-11-04
 */
const GoodsCategoryMgmtScreen = () => {
  const [extraParams, setExtraParams] = useState<CommonRecord>();

  const tableRef = useRef<BizTableRef<CommonRecord>>(null);

  const {
    data: treeData,
    reload: reloadTreeData,
    isLoading,
  } = useQuery(
    bossGoodsCategoryQueryTree({
      goodsTypeId: OfficialGoodsType['图书'],
    }),
  );

  const { mutate: mutateBatchEnable } = useMutation(
    bossGoodsCategoryBatchEnable,
  );

  const { mutate: mutateBatchDisable } = useMutation(
    basicGoodsCategoryBatchDisable,
  );

  const { mutate: mutateBatchDelete } = useMutation(
    basicGoodsCategoryBatchDelete,
  );

  const { mutate: mutateDelete } = useMutation(basicGoodsCategoryDelete);

  const { mutate: mutateCreateCategory } = useMutation(bossGoodsCategoryCreate);

  const { mutate: mutateUpdateCategory } = useMutation(bossGoodsCategoryUpdate);

  const reload = useCallback(async () => {
    reloadTreeData();
    await tableRef.current?.reload();
  }, [reloadTreeData]);

  const onTreeNodeAdd = useCallback(
    async (p: { parentId?: Key; title: string }) => {
      const { data } = await mutateCreateCategory({
        categoryName: p.title,
        parentId: p.parentId ? String(p.parentId) : undefined,
        goodsTypeId: OfficialGoodsType['图书'],
      });

      reload();
      return !!data;
    },
    [mutateCreateCategory, reload],
  );

  const onTreeSortChange = useCallback(
    async (p: { key: Key; parentId?: Key; sortedKeys?: Key[] }) => {
      const { data } = await mutateUpdateCategory({
        id: Number(p.key),
        parentId: p.parentId ? String(p.parentId) : undefined,
        sortedIds: p.sortedKeys?.map(Number),
      });

      reload();
      return !!data;
    },
    [mutateUpdateCategory, reload],
  );

  const onTreeNodeChange = useCallback(
    async (params: {
      key: Key;
      value?: string;
      node: TreeDataNodeWithParents;
      type: 'edit' | 'delete';
    }) => {
      const { type, value, key } = params;
      if (type === 'edit') {
        const { success } = await mutateUpdateCategory({
          id: Number(key),
          categoryName: value || '',
        });
        if (success) {
          message.success('编辑成功');
          reload();
        }
      } else {
        const response = await mutateBatchDelete({ ids: key.toString() });
        batchOperationConfirm({
          response,
          tableId: '1732092564',
          successMsg: '删除成功',
          reload,
        });
      }
      return true;
    },
    [mutateBatchDelete, mutateUpdateCategory, reload],
  );

  const leftToolbar = useMemo((): ReactElement => {
    return (
      <Flex vertical={false} gap={8}>
        <AddModal
          treeData={treeData}
          mutateCreateCategory={mutateCreateCategory}
          reload={reload}
        />
        <BatchDropdown
          tableRef={tableRef}
          enableProps={{
            batchResult: true,
            tableId: '1730773472',
            onConfirm: (ids) => {
              return mutateBatchEnable({ ids: ids.join(',') });
            },
          }}
          disableProps={{
            batchResult: true,
            tableId: '1730773477',
            onConfirm: (ids) => {
              return mutateBatchDisable({ ids: ids.join(',') });
            },
          }}
          deleteProps={{
            batchResult: true,
            tableId: '1730773481',
            onConfirm: (ids) => {
              return mutateBatchDelete({ ids: ids.join(',') });
            },
          }}
          reload={reload}
        />
      </Flex>
    );
  }, [
    mutateBatchDelete,
    mutateBatchDisable,
    mutateBatchEnable,
    mutateCreateCategory,
    reload,
    treeData,
  ]);

  const tableColumns = useMemo(() => {
    return getTableColumns({
      treeData,
      reload,
      mutateDelete,
      mutateUpdateCategory,
    });
  }, [mutateDelete, mutateUpdateCategory, reload, treeData]);

  return (
    <BizTable
      table={{
        wrapperClassName: twMerge('px-sm'),
        id: '1730686845',
        columns: tableColumns,
        tableRef,
        rowSelection: { type: 'checkbox' },
        rowKey: 'id',
      }}
      search={{ searchColumns: searchConfigs }}
      requestConfig={{
        api: { url: bossGoodsCategoryPageQueryUrl },
        extraParams,
      }}
      treeProps={{
        treeData,
        treeLoading: isLoading,
        showSearch: true,
        showAdd: true,
        showDelete: true,
        showEdit: true,
        deleteConfirm: {
          content: <Typography.Text>确定删除该分类吗？</Typography.Text>,
        },
        onClick: (_, node) => {
          setExtraParams({ selfAndSubSearchId: node.key || -1 });
        },
        onTreeNodeAdd,
        onTreeSortChange,
        onTreeNodeChange,
      }}
      toolbar={{ left: leftToolbar }}
    />
  );
};

export default GoodsCategoryMgmtScreen;
