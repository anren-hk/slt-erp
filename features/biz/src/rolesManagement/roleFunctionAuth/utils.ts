import { treeDataLoop } from '@slt/utils';
import { cloneDeep } from 'lodash-es';
import type { RoleListResourceDTO } from '@slt/services';

export type RoleListResourceDTOWithStatus = Omit<
  RoleListResourceDTO,
  'children'
> & {
  checked?: boolean;
  indeterminate?: boolean;
  children: RoleListResourceDTOWithStatus[];
};

export const updateParentIndeterminateStatus = (
  treeData: RoleListResourceDTO[],
  fromSource = false,
): RoleListResourceDTOWithStatus[] => {
  const processNode = (
    node: RoleListResourceDTOWithStatus,
  ): {
    isAllChecked: boolean;
    isAllUnchecked: boolean;
  } => {
    // 如果没有子节点，直接返回
    if (!node.children?.length) {
      node.checked = fromSource ? node.extra.permission : node.checked;
      return {
        isAllChecked: fromSource ? node.extra.permission : !!node.checked,
        isAllUnchecked: fromSource ? !node.extra.permission : !node.checked,
      };
    }

    // 先处理所有子节点
    const childrenStatus = node.children.map((child) => processNode(child));

    // 检查子节点状态
    const isAllChecked = childrenStatus.every((status) => status.isAllChecked);
    const isAllUnchecked = childrenStatus.every(
      (status) => status.isAllUnchecked,
    );

    // 设置当前节点的状态
    node.indeterminate = !isAllChecked && !isAllUnchecked;
    node.checked = isAllChecked;

    return {
      isAllChecked,
      isAllUnchecked,
    };
  };

  // 深拷贝原数据
  const newTreeData = cloneDeep(treeData);
  newTreeData.forEach((node) => processNode(node));
  return newTreeData;
};

export const findNodePathBySearchText = (
  treeData: RoleListResourceDTOWithStatus[],
  searchText: string,
): RoleListResourceDTOWithStatus[][] => {
  if (!treeData?.length || !searchText?.trim()) {
    return [];
  }

  const results: RoleListResourceDTOWithStatus[][] = [];
  const uniquePaths = new Set<string>();
  const searchLowerCase = searchText.toLowerCase();

  // 遍历一级节点
  for (const firstLevel of treeData) {
    const firstLevelMatch = firstLevel.title
      ?.toLowerCase()
      .includes(searchLowerCase);

    // 遍历二级节点
    for (const secondLevel of firstLevel.children || []) {
      const secondLevelMatch = secondLevel.title
        ?.toLowerCase()
        .includes(searchLowerCase);

      // 如果一级或二级节点匹配
      if (firstLevelMatch || secondLevelMatch) {
        const pathKey = `${firstLevel.key}_${secondLevel.key}`;

        if (!uniquePaths.has(pathKey)) {
          uniquePaths.add(pathKey);
          results.push([firstLevel, secondLevel]);
        }
      }

      // 遍历三级节点，如果匹配则记录其一二级路径
      for (const thirdLevel of secondLevel.children || []) {
        if (thirdLevel.title?.toLowerCase().includes(searchLowerCase)) {
          const pathKey = `${firstLevel.key}_${secondLevel.key}`;

          if (!uniquePaths.has(pathKey)) {
            uniquePaths.add(pathKey);
            results.push([firstLevel, secondLevel]);
          }
        }

        for (const forthLevel of thirdLevel.children || []) {
          if (forthLevel.title?.toLowerCase().includes(searchLowerCase)) {
            const pathKey = `${firstLevel.key}_${secondLevel.key}}`;

            if (!uniquePaths.has(pathKey)) {
              uniquePaths.add(pathKey);
              results.push([firstLevel, secondLevel]);
            }
          }
        }
      }
    }
  }

  return results;
};

export function findNodePathByKey(
  nodes: RoleListResourceDTOWithStatus[],
  key: string,
): RoleListResourceDTOWithStatus[] {
  if (!nodes || !key) {
    return [];
  }

  for (const node of nodes) {
    // 检查当前节点是否匹配
    if (node.key === key) {
      return [node];
    }

    // 递归检查子节点
    if (node.children) {
      const childPath = findNodePathByKey(node.children, key);
      if (childPath.length > 0) {
        return [node, ...childPath];
      }
    }
  }

  return [];
}

export const getCheckAllStatus = (
  authData: RoleListResourceDTOWithStatus[],
) => {
  let isCheckAll = true;
  let indeterminate = false;
  let isNotCheckAll = true;

  treeDataLoop(authData, (item) => {
    if (item.checked) {
      indeterminate = true;
      isNotCheckAll = false;
    } else {
      isCheckAll = false;
    }
  });

  return {
    isCheckAll, // 全选
    isNotCheckAll, // 全不选
    indeterminate: indeterminate && !isCheckAll && !isNotCheckAll,
  };
};
