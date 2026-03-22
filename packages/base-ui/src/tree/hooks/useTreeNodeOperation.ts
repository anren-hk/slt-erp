import { Modal } from 'antd';
import type { Key } from 'react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import type { TreeDataNodeWithParents } from '../types';

type Props = {
  treeData?: TreeDataNodeWithParents[];
  /** 编辑树组件 */
  onTreeNodeChange?: (params: {
    key: Key;
    value?: string;
    node: TreeDataNodeWithParents;
    type: 'edit' | 'delete';
  }) => Promise<boolean>;
  /** 树排序发生变化 */
  onTreeSortChange?: (params: {
    key: Key;
    dragNode: TreeDataNodeWithParents;
    targetNode: TreeDataNodeWithParents;
    parentId?: Key;
    index?: number;
    sortedKeys?: Key[];
  }) => Promise<boolean>;
  onSelectFromProps?: (
    keys: Key[],
    e: any, //TODO
  ) => void;
  /**自定义搜索 */
  onSearch?: (value?: string) => void;
};

export const useTreeNodeOperation = (props: Props) => {
  const {
    treeData,
    onTreeNodeChange,
    onTreeSortChange,
    onSelectFromProps,
    onSearch,
  } = props;
  const [editModalOpen, setEditModalOpen] = useState<boolean>(false);

  /** 当前选中的nodes */
  const [currentSelectNodes, setCurrentSelectNodes] = useState<
    TreeDataNodeWithParents[] | undefined
  >(undefined);

  const currentSelectKeys = useMemo(() => {
    return currentSelectNodes?.map((node) => node.key);
  }, [currentSelectNodes]);

  /** 当前正在编辑的node */
  const [currentEditNode, setCurrentEditNode] = useState<
    TreeDataNodeWithParents | undefined
  >(undefined);

  const [expandedKeys, setExpandedKeys] = useState<React.Key[]>(
    treeData?.[0]?.key ? [treeData?.[0].key] : [],
  );

  const [isSetExpandedKeys, setIsSetExpandedKeys] = useState<boolean>(false);

  useEffect(() => {
    if (!isSetExpandedKeys && treeData?.length) {
      setExpandedKeys([treeData?.[0]?.key ?? -1]);
      setIsSetExpandedKeys(true);
    }
  }, [expandedKeys?.length, treeData, isSetExpandedKeys]);

  const [autoExpandParent, setAutoExpandParent] = useState(true);

  const [searchValue, setSearchValue] = useState<string | undefined>(undefined);

  const onExpand = (newExpandedKeys: React.Key[]) => {
    setExpandedKeys(newExpandedKeys);
    setAutoExpandParent(false);
  };

  const onSearchChange = useCallback(
    (value: string) => {
      if (onSearch) {
        onSearch(value);
        return;
      }

      setSearchValue(value);

      if (!value.length) {
        return null;
      }

      const getAllMatchingKeys = (
        nodes: TreeDataNodeWithParents[],
        searchValue: string,
      ): Key[] => {
        const matchingKeys: Key[] = [];

        const searchTree = (nodes: TreeDataNodeWithParents[]) => {
          nodes.forEach((node) => {
            if (node.title?.toString().includes(searchValue)) {
              matchingKeys.push(node.key);
            }
            if (node.children) {
              searchTree(node.children);
            }
          });
        };

        searchTree(nodes);
        return matchingKeys;
      };

      const matchingKeys = getAllMatchingKeys(treeData ?? [], value);
      setAutoExpandParent(true);
      setExpandedKeys(matchingKeys);
    },
    [onSearch, treeData],
  );

  const onCloseEditModal = useCallback(() => {
    setEditModalOpen(false);
    setCurrentEditNode(undefined);
  }, []);

  const onSelect = useCallback(
    (
      keys: Key[],
      e: { selected: boolean; selectedNodes: TreeDataNodeWithParents[] },
    ) => {
      if (keys.length > 0) {
        setCurrentSelectNodes(e.selectedNodes);
        onSelectFromProps?.(keys, e);
      }
    },
    [onSelectFromProps],
  );

  /** 处理点击编辑事件 */
  const onClickEdit = useCallback((node: TreeDataNodeWithParents) => {
    setCurrentEditNode(node);
    setEditModalOpen(true);
  }, []);

  /** 确认编辑弹窗 */
  const onConfirmEditModal = useCallback(
    async (value: string) => {
      if (currentEditNode) {
        const success = await onTreeNodeChange?.({
          key: currentEditNode.key,
          value,
          node: currentEditNode,
          type: 'edit',
        });
        if (
          (typeof success === 'object' && success?.success) ||
          (typeof success === 'boolean' && success)
        ) {
          onCloseEditModal();
        }
      } else {
        onCloseEditModal();
      }
    },
    [currentEditNode, onTreeNodeChange, onCloseEditModal],
  );

  const onDrop = async (dropInfo: {
    node: TreeDataNodeWithParents & { pos: string };
    dragNode: TreeDataNodeWithParents;
    dropPosition: number;
    dropToGap: boolean;
  }) => {
    const { node, dragNode, dropPosition, dropToGap } = dropInfo;
    const dropKey = node?.key;
    const dragKey = dragNode?.key;
    const dropPos = node.pos.split('-');
    const adjustedDropPosition =
      dropPosition - Number(dropPos[dropPos.length - 1]);

    let parentId: Key | undefined;
    let index: number | undefined = 0;
    let sortedKeys = [];

    if (!dropToGap) {
      // 如果不是放在节点之间，则放在目标节点的子节点中
      parentId = dropKey;
      index = 0;
      sortedKeys = [
        dragKey,
        ...(node.children || [])
          .filter((item) => item.key !== dragKey)
          .map((child) => child.key),
      ];
    } else {
      parentId = node.parent?.key;
      index = node.parent?.children?.findIndex(
        (child) => child.key === dropKey,
      );
      if (adjustedDropPosition === 1 && index !== undefined) {
        index += 1;
      }

      const childrenNodes =
        node.parent?.children?.filter(
          (item: { key: Key }) => item.key !== dragKey,
        ) ?? [];

      const newNodes = [
        ...childrenNodes.slice(0, index),
        dragNode,
        ...childrenNodes.slice(index),
      ];

      sortedKeys = newNodes.map((item) => item.key);
    }

    await onTreeSortChange?.({
      key: dragKey,
      dragNode: dragNode,
      targetNode: node,
      parentId,
      index,
      sortedKeys,
    });
  };

  return {
    editModalOpen,
    currentEditNode,
    currentSelectNodes,
    currentSelectKeys,
    expandedKeys,
    autoExpandParent,
    searchValue,
    setCurrentSelectNodes,
    onExpand,
    onSearchChange,
    onClickEdit,
    onCloseEditModal,
    onConfirmEditModal,
    onDrop,
    onSelect,
  };
};
