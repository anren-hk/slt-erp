import type { TreeDataNodeWithParents, TreeProps } from '@slt/base-ui';
import type { CategorySpuQueryTreeDTO } from '@slt/services';

import { GoodsCombineType } from '@slt/utils';
import { message } from '@slt/base-ui';
import { net } from '@slt/net';

import { useCallback, useEffect, useState } from 'react';
import type { Key } from 'react';

import {
  basicGoodsCategorySpuCreate,
  basicGoodsCategorySpuDelete,
  basicGoodsCategorySpuQueryTree,
  basicGoodsCategorySpuUpdate,
} from '@slt/services';

export const useTreeData = (treeRef: TreeProps['treeRef']) => {
  const [treeData, setTreeData] = useState<CategorySpuQueryTreeDTO[]>([]);

  const [selectedNode, setSelectedNode] = useState<
    TreeDataNodeWithParents | undefined
  >(undefined);

  const [treeLoading, setTreeLoading] = useState(false);

  const fetchTreeData = useCallback(async () => {
    setTreeLoading(true);
    const res = await net
      .fetch(
        basicGoodsCategorySpuQueryTree({
          goodsType: GoodsCombineType['组合'],
          tenantType: 2,
          defaultCategory: true,
        }),
      )
      .finally(() => {
        setTreeLoading(false);
      });
    setTreeData(res.data ?? []);
  }, []);

  useEffect(() => {
    void fetchTreeData();
  }, [fetchTreeData]);

  const onTreeNodeChange = useCallback(
    async (params: {
      key: Key;
      value?: string;
      node: TreeDataNodeWithParents;
      type: 'edit' | 'delete';
    }) => {
      const { type, value, key } = params;
      if (type === 'edit') {
        const response = await net.fetch(
          basicGoodsCategorySpuUpdate({
            id: Number(key),
            categoryName: value ?? '',
          }),
        );
        if (response.success) {
          message.success('编辑成功');
          void fetchTreeData();
        }
      } else {
        const { success } = await net.fetch(
          basicGoodsCategorySpuDelete({
            id: key.toString(),
          }),
        );
        if (success) {
          message.success('删除成功');
          void fetchTreeData();

          if (selectedNode?.key === key) {
            // 删除当前节点时，选中最顶层
            setSelectedNode(treeData?.[0] ?? undefined);
            treeRef?.current?.setCurrentSelectNodes(
              treeData?.[0] ? [treeData[0]] : undefined,
            );
          }
        }
      }
      return true;
    },
    [fetchTreeData, selectedNode?.key, treeRef, treeData],
  );

  const onTreeSortChange = useCallback(
    async (params: {
      key: Key;
      dragNode: TreeDataNodeWithParents;
      parentId?: Key;
      index?: number;
      sortedKeys?: Key[];
    }) => {
      const { parentId, key, sortedKeys } = params;
      const response = await net.fetch(
        basicGoodsCategorySpuUpdate({
          id: Number(key),
          parentId: parentId ? parentId.toString() : undefined,
          sortedIds: sortedKeys?.map((key) => Number(key)),
        }),
      );
      if (response.success) {
        message.success('排序成功');
        void fetchTreeData();
      }
      return true;
    },
    [fetchTreeData],
  );

  const onTreeNodeAdd = useCallback(
    async (params: { parentId?: Key; title: string }) => {
      const { parentId, title } = params;
      const response = await net.fetch(
        basicGoodsCategorySpuCreate({
          categoryName: title,
          goodsType: GoodsCombineType['组合'],
          parentId: parentId?.toString(),
        }),
      );
      if (response.success) {
        message.success('添加成功');
        void fetchTreeData();
        return true;
      }
      return false;
    },
    [fetchTreeData],
  );

  const onSelectTreeNode = useCallback(
    (
      selectedKeys: Key[],
      info: {
        node: TreeDataNodeWithParents;
      },
    ) => {
      setSelectedNode(info.node);
    },
    [],
  );

  return {
    treeData,
    selectedNode,
    treeLoading,
    onTreeNodeChange,
    onTreeSortChange,
    onTreeNodeAdd,
    onSelectTreeNode,
  };
};
