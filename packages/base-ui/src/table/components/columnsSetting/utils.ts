import { isEqual } from 'lodash-es';
import type { TableColumnType } from '../../types';
import type { SettingDataType } from './type';

/**
 * 将表格列配置转换为设置数据格式
 */
export const convertColumnsToSettingData = <RecordType>(
  columns: TableColumnType<RecordType>[],
  defaultColumnsNames: Record<string, string>,
  parentKey = [] as string[],
  isChild = false,
): SettingDataType[] => {
  return columns.map((col) => {
    let config = col.columnSettingConfig;

    if (col.fixed === 'right') {
      config = {
        ...col.columnSettingConfig,
        disableSort: true,
        disableFixed: true,
      };
    }

    const settingData: SettingDataType = {
      key: col.key,
      title: defaultColumnsNames[col.key],
      showTitle: col.title,
      fixed: !!col.fixed,
      visible: !col.hidden,
      config,
      isChild,
      isFixedRight: col.fixed === 'right',
      parentKey,
    };

    if (col.children && col.children.length > 0) {
      settingData.children = convertColumnsToSettingData(
        col.children,
        defaultColumnsNames,
        [...parentKey, col.key],
        true,
      );
    }

    return settingData;
  });
};

/**
 * 递归更新嵌套项
 */
export const updateNestedItems = (
  items: SettingDataType[],
  updateFn: (item: SettingDataType) => SettingDataType,
): SettingDataType[] => {
  return items.map((item) => {
    const updatedItem = updateFn(item);
    if (item.children && item.children.length > 0) {
      updatedItem.children = updateNestedItems(item.children, updateFn);
    }
    return updatedItem;
  });
};

export const checkIsSameSettingData = (
  target: SettingDataType,
  source: SettingDataType,
) => {
  return isEqual(
    [...target.parentKey, target.key],
    [...source.parentKey, source.key],
  );
};

const updateChildren = (
  item: SettingDataType,
  visible: boolean,
): SettingDataType => {
  const updated = { ...item, visible };
  if (item.children && item.children.length > 0) {
    updated.children = item.children.map((child) =>
      updateChildren(child, visible),
    );
  }
  return updated;
};

const findItemByKey = (
  items: SettingDataType[],
  targetRow: SettingDataType,
): SettingDataType | null => {
  for (const item of items) {
    if (checkIsSameSettingData(item, targetRow)) {
      return item;
    }
    if (item.children && item.children.length > 0) {
      const found = findItemByKey(item.children, targetRow);
      if (found) {
        return found;
      }
    }
  }
  return null;
};

/**
 * 级联更新可见性
 */
export const updateVisibilityWithCascade = (
  items: SettingDataType[],
  targetRow: SettingDataType,
): SettingDataType[] => {
  return items.map((item) => {
    if (checkIsSameSettingData(item, targetRow)) {
      // 如果当前项是目标项，直接更新
      if (item.children && item.children.length > 0) {
        /**
         * 如果存在子级，父级变动子级跟随变动
         */
        return updateChildren({ ...item, ...targetRow }, !!targetRow.visible);
      }

      return { ...item, ...targetRow };
    }

    // 如果当前项存在子级，则尝试在子级查找目标项
    if (item.children && item.children.length > 0) {
      const updatedItem = {
        ...item,
        children: updateVisibilityWithCascade(item.children, targetRow),
      };

      // 检查是否有子级被修改，如果有则更新父级状态

      // 在当前或者当前子级（子级以及更深子级）中
      const hasTargetInChildren = item.children.some(
        (child) =>
          checkIsSameSettingData(child, targetRow) ||
          (child.children && findItemByKey(child.children, targetRow)),
      );

      if (hasTargetInChildren) {
        // 主要子级存在显示状态，父级则需要为显示状态；如果子项全部隐藏则自身也要隐藏
        const anyChildVisible = updatedItem.children.some(
          (child) => child.visible,
        );
        updatedItem.visible = anyChildVisible;
      }

      return updatedItem;
    }

    return item;
  });
};

/**
 * 工具函数：检查项是否有子项
 */
const hasChildren = (item: SettingDataType): boolean => {
  return !!(item.children && item.children.length > 0);
};

/**
 * 工具函数：将树形结构扁平化
 */
export const flattenSettingData = (
  items: SettingDataType[],
): SettingDataType[] => {
  return items.reduce((acc, item) => {
    acc.push(item);
    if (hasChildren(item)) {
      acc.push(...flattenSettingData(item.children!));
    }
    return acc;
  }, [] as SettingDataType[]);
};

/**
 * 固定列状态只能在父级，子级无法操作
 * 这里不考虑操作列，操作列禁止操作
 */
export const updateFixedWithCascade = (
  items: SettingDataType[],
  targetRow: SettingDataType,
): SettingDataType[] => {
  const targetIndex = items.findIndex((item) => item.key === targetRow.key);

  const targetItem = items[targetIndex];

  // 如果未找到目标项，直接返回原数据
  if (!targetItem) {
    return items;
  }

  const isChangeFixed = targetItem.fixed !== targetRow.fixed;

  // 如果没有改变固定状态
  if (!isChangeFixed) {
    return items;
  }

  return items.map((item, index) => {
    if (item.isFixedRight) {
      return item;
    }

    if (targetRow.fixed) {
      if (index <= targetIndex) {
        return {
          ...item,
          fixed: true,
          children: item.children?.length
            ? updateNestedItems(item.children, (i) => ({ ...i, fixed: true }))
            : undefined,
        };
      }

      return item;
    }

    if (index >= targetIndex) {
      return {
        ...item,
        fixed: false,
        children: item.children?.length
          ? updateNestedItems(item.children, (i) => ({ ...i, fixed: false }))
          : undefined,
      };
    }

    return item;
  });
};

/**
 * 验证显示名不能为空
 */
export const validateShowTitle = (items: SettingDataType[]): boolean => {
  for (const item of items) {
    if (item.visible && (!item.showTitle || item.showTitle.trim() === '')) {
      return false;
    }
    if (item.children && !validateShowTitle(item.children)) {
      return false;
    }
  }
  return true;
};

export const validateFixedColumns = (items: SettingDataType[]): boolean => {
  const flattenItems = (data: SettingDataType[]): SettingDataType[] => {
    return data.reduce((acc, item) => {
      acc.push(item);
      if (item.children) {
        acc.push(...flattenItems(item.children));
      }
      return acc;
    }, [] as SettingDataType[]);
  };

  const flatItems = flattenItems(items);
  const visibleItems = flatItems.filter((item) => item.visible);

  if (visibleItems.length === 0) {
    return true;
  }

  // 最后一列是右固定，排除最后一列进行检查
  const itemsToCheck = visibleItems.at(-1)?.isFixedRight
    ? visibleItems.slice(0, -1)
    : visibleItems;

  let foundNonFixed = false;
  for (const item of itemsToCheck) {
    if (item.fixed === true) {
      if (foundNonFixed) {
        return false; // 固定列不连续
      }
    } else {
      foundNonFixed = true;
    }
  }

  return true;
};

export const sortColumnsByOtherColumns = (
  columns: SettingDataType[],
  otherColumns: SettingDataType[],
): SettingDataType[] => {
  const keyOrder = otherColumns.map((item) => item.key);

  // 提取出需要排序的列
  const orderedCols = columns.filter((col) => keyOrder.includes(col.key));

  // 按配置顺序排列这些列
  orderedCols.sort((a, b) => keyOrder.indexOf(a.key) - keyOrder.indexOf(b.key));

  // 再根据 columns 原顺序重建结果
  const result: SettingDataType[] = [];
  let orderedIndex = 0;

  for (const col of columns) {
    if (keyOrder.includes(col.key)) {
      // 用排好序的列替换
      result.push(orderedCols[orderedIndex++]);
    } else {
      // 保持原位置
      result.push(col);
    }
  }

  return result;
};

export const generateOnlyKey = (item: SettingDataType) => {
  return [...item.parentKey, item.key].join('-');
};

export const getKeysByOnlyKey = (onlyKey: string) => {
  const keys = onlyKey.split('-');

  const key = keys.at(-1)!;
  const parentKey = keys.slice(0, -1);

  return {
    key,
    parentKey,
  };
};

export const getNodeByParentKey = (
  parentKey: string[],
  tree: SettingDataType[],
) => {
  let currentList: SettingDataType[] = tree;
  let targetNode: SettingDataType[] = [];

  if (!parentKey.length) {
    // 不存在父级时，直接返回
    return tree;
  }

  for (const key of parentKey) {
    // 如果当前层级列表不存在（比如走到尽头了），直接返回 null
    if (!currentList || !Array.isArray(currentList)) {
      return [];
    }

    // 在当前层级找到匹配 key 的节点
    targetNode = currentList.find((node) => node.key === key)?.children ?? [];

    // 如果这一层没找到，说明路径断了，返回 null
    if (!targetNode.length) {
      return [];
    }

    // 将搜索范围更新为当前节点的子集，准备下一次循环
    currentList = targetNode;
  }

  return targetNode;
};
