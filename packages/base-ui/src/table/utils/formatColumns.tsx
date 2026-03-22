import { ColumnWidth } from './columnWidth';
import type { TableColumnType } from '../types';
import type { ColumnType } from 'antd/es/table/interface';
import { upperFirst } from 'lodash-es';
import { Flex, Typography } from 'antd';
import { SysTooltip } from '../../sysTooltip/SysTooltip';

/**
 * 格式化表格列的 key
 * 分组表头也需要传递 key,内部额外处理
 * @description 未设置 dataIndex 的列时，将 key 赋值给 dataIndex
 */
export const formatColumnsKey = <RecordType,>(
  columns: TableColumnType<RecordType>[],
): TableColumnType<RecordType>[] => {
  return columns.map((column) => {
    // 如果有子列，递归处理子列，并清除父级的 dataIndex
    if (column.children && column.children.length > 0) {
      const { dataIndex: _, ...restColumn } = column;
      return {
        ...restColumn,
        children: formatColumnsKey(column.children),
      };
    }

    // 处理叶子节点的 key
    let dataIndex = column.dataIndex;

    if (!column.dataIndex) {
      dataIndex = column.key;
    }

    return {
      ...column,
      dataIndex,
    };
  });
};

/**
 * 格式化表格列的宽度
 */
export const formatColumnsWidth = <RecordType,>(
  columns: TableColumnType<RecordType>[],
  resizableHeader?: boolean,
): TableColumnType<RecordType>[] => {
  return columns.map((column) => {
    const { width: oldWidth } = column;
    // 处理表格列宽
    let width: number | `${number}%` | undefined = resizableHeader
      ? ColumnWidth.Common
      : undefined;

    if (oldWidth) {
      if (typeof oldWidth === 'number') {
        width = oldWidth;
      } else if (upperFirst(oldWidth) in ColumnWidth) {
        width = ColumnWidth[upperFirst(oldWidth) as keyof typeof ColumnWidth];
      } else {
        width = oldWidth as `${number}%`;
      }
    }

    return {
      ...column,
      width,
    };
  });
};

/**
 * 格式化表格列的标题
 * @description 处理表格标题的 render 函数
 */
export const formatColumnsTitle = <RecordType,>(
  columns: Array<TableColumnType<RecordType>>,
): ColumnType<RecordType>[] => {
  return columns.map((column) => {
    const newColumn = { ...column };

    // 如果有子列，递归处理
    if (newColumn.children && newColumn.children.length > 0) {
      return {
        ...newColumn,
        children: formatColumnsTitle(newColumn.children),
      };
    }

    // 处理表格标题
    let title: React.ReactNode = newColumn.title;

    if (newColumn.titleRender) {
      title = newColumn.titleRender(newColumn.title || '');
    }

    const tooltips =
      typeof newColumn?.tooltips === 'string'
        ? { title: newColumn?.tooltips }
        : newColumn?.tooltips;

    title = (
      <Flex className="w-full">
        <Typography.Text
          className="line-clamp-1 w-full truncate font-strong"
          title={newColumn.title}
        >
          {title}
        </Typography.Text>
        {tooltips ? <SysTooltip {...tooltips} /> : null}
      </Flex>
    );

    return {
      ...newColumn,
      title,
    };
  });
};

/**
 * 过滤隐藏的列
 */
export const filterHiddenColumns = <T,>(
  columns: TableColumnType<T>[],
): TableColumnType<T>[] =>
  columns
    .map((col) =>
      col.children
        ? { ...col, children: filterHiddenColumns(col.children) }
        : col,
    )
    .filter(
      (col) =>
        !col.hidden && // 不要隐藏列
        (!col.children || col.children.length > 0), // 没有 children 或 children 非空
    );

/**
 * 将 visible 转换为 hidden
 * hidden 控制列是否存在
 * visible 控制列是否显示
 */
export const convertVisibleToHidden = <T,>(
  columns: TableColumnType<T>[],
): TableColumnType<T>[] => {
  return columns.map((col) => {
    const { visible: colVisible = true } = col;

    // 如果有 children，先递归处理
    if (col.children && col.children.length > 0) {
      const processedChildren = convertVisibleToHidden(col.children);
      // 如果所有子列都是 hidden: true，父级也设置为 hidden: true
      const allChildrenHidden = processedChildren.every(
        (child) => child.hidden === true,
      );

      return {
        ...col,
        hidden: allChildrenHidden ? true : !colVisible,
        children: processedChildren,
      };
    }

    // 没有 children，直接转换
    return { ...col, hidden: !colVisible };
  });
};
