import type { TreeDataNode } from 'antd';
import { useMemo } from 'react';

export const useTreeDataWithParents = (treeData: TreeDataNode[]) => {
  const treeDataWithParents = useMemo(() => {
    const addParentToNodes = (
      nodes: TreeDataNode[],
      parent: TreeDataNode | undefined = undefined,
    ): TreeDataNode[] => {
      return nodes.map((node) => {
        const newNode = { ...node, parent };
        if (newNode.children) {
          newNode.children = addParentToNodes(newNode.children, newNode);
        }
        return newNode;
      });
    };

    return addParentToNodes(treeData);
  }, [treeData]);

  return {
    treeDataWithParents,
  };
};
