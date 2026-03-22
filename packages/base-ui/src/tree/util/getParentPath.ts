import type { Key } from 'react';
import type { TreeDataNodeWithParents } from '../types';

/** 通过parent获取树路径 */
export const getParentPath = (node: TreeDataNodeWithParents): Key[] => {
  if (node.parent) {
    return [node.parent.key, ...getParentPath(node.parent)];
  } else {
    return [];
  }
};
