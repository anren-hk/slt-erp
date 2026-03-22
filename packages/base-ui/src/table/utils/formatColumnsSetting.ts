import {
  getLayoutConfigById,
  type LayoutConfigItem,
  type NestedStructure,
  type OrderStructure,
} from './layoutConfigStore';
import type { TableColumnType } from '../types';

/**
 * 根据用户列配置，对原columns数据做一下转换
 * @param id table id
 * @param columns 原columns数据
 * @returns 转换后的columns数据
 */
export const formatColumnsSetting = <RecordType>(
  id: string,
  columns: TableColumnType<RecordType>[],
  currentLayoutConfig?: LayoutConfigItem,
): TableColumnType<RecordType>[] => {
  const layoutConfig = getLayoutConfigById(id);

  const {
    columnsWidth,
    columnsHidden,
    columnsOrder,
    columnsFixed,
    columnsName,
  } = currentLayoutConfig ?? layoutConfig;

  // 对可排序的列进行排序
  const sortedColumns = columnsOrder?.length
    ? sortColumnsByOrder(columns, columnsOrder)
    : columns;

  return sortedColumns.map((col) => {
    const {
      key,
      title: colTitle,
      fixed: colFixed,
      width: colWidth,
      hidden: colHidden,
    } = col;

    const colKey = key;

    // width (递归查找)
    let width = colWidth;
    const widthVal = findNestedValue(columnsWidth, colKey);
    if (typeof widthVal === 'number') {
      width = widthVal;
    }

    // hidden (递归查找)
    let hidden = colHidden;
    const hiddenVal = findNestedValue(columnsHidden, colKey);
    if (typeof hiddenVal === 'boolean') {
      hidden = hiddenVal;
    }

    // fixed (递归查找)
    let fixed = colFixed;
    const fixedVal = findNestedValue(columnsFixed, colKey);
    if (typeof fixedVal === 'boolean') {
      fixed = fixedVal;
    }

    // title (递归查找)
    let title = colTitle;
    const nameVal = findNestedValue(columnsName, colKey);
    if (typeof nameVal === 'string') {
      title = nameVal;
    }

    // 递归处理子列
    let children = col.children;
    if (children && children.length > 0) {
      const orderItem = columnsOrder?.find((item) => item.key === col.key);
      const hiddenItem = columnsHidden?.find((item) => item.key === col.key);
      const fixedItem = columnsFixed?.find((item) => item.key === col.key);
      const nameItem = columnsName?.find((item) => item.key === col.key);
      const widthItem = columnsWidth?.find((item) => item.key === col.key);

      children = formatColumnsSetting(id, children, {
        columnsOrder: orderItem?.children,
        columnsHidden: hiddenItem?.children,
        columnsFixed: fixedItem?.children,
        columnsName: nameItem?.children,
        columnsWidth: widthItem?.children,
      });
    }

    return {
      ...col,
      width,
      hidden,
      fixed,
      title,
      children,
    };
  });
};

/**
 * 根据树形排序结构对列进行排序（只处理当前层）
 */
const sortColumnsByOrder = <RecordType>(
  columns: TableColumnType<RecordType>[],
  orderStructure: OrderStructure[],
): TableColumnType<RecordType>[] => {
  const keyOrder = orderStructure.map((item) => item.key);

  // 提取出需要排序的列
  const orderedCols = columns.filter((col) => keyOrder.includes(col.key));

  // 按配置顺序排列这些列
  orderedCols.sort((a, b) => keyOrder.indexOf(a.key) - keyOrder.indexOf(b.key));

  // 再根据 columns 原顺序重建结果
  const result: TableColumnType<RecordType>[] = [];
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

/**
 * 递归查找 NestedStructure 中的值
 */
const findNestedValue = <T>(
  structure: NestedStructure<T>[] | undefined,
  key: string,
): T | undefined => {
  if (!structure) {
    return undefined;
  }
  for (const item of structure) {
    if (item.key === key) {
      return item.value;
    }
    if (item.children) {
      const result = findNestedValue(item.children, key);
      if (result !== undefined) {
        return result;
      }
    }
  }
  return undefined;
};
