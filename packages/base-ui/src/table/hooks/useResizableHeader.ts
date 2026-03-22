import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type SyntheticEvent,
} from 'react';
import type { ResizeCallbackData } from 'react-resizable';
import { ResizableTitle } from '../components/resizableTitle/ResizableTitle';
import '../components/resizeTableHeader/style.css';
import type { TableColumnType, TableProps } from '../types';
import { useStyles } from '../useStyles';
import { PLACEHOLDER } from '../utils/constant';
import { useLayoutChange } from './useLayoutChange';
import { isUndefined } from 'lodash-es';

/**
 * 可调整列宽的表格
 * 会额外添加一列 { key: PLACEHOLDER }，不设置 列宽，作为适应列宽的占位符
 * 可通过 resizableHeader 配置是否开启
 */
export const useResizableHeader = <RecordType>(
  props: TableProps<RecordType>,
  propsColumns: TableColumnType<RecordType>[],
) => {
  const { resizableHeader = true, id } = props;

  const [tableColumns, setTableColumns] =
    useState<TableColumnType<RecordType>[]>(propsColumns);

  const { styles } = useStyles();
  const { onColumnsWidthChange, onSaveLayoutConfig } = useLayoutChange(id);

  const handleResize = useCallback(
    (index: number, key: string) => {
      return (e: SyntheticEvent, { size }: ResizeCallbackData) => {
        setTableColumns((pre) => {
          const nextColumns = [...pre];
          let parentKey: string | undefined;
          // 说明就是拖拽的当前列
          if (key === nextColumns[index].key) {
            nextColumns[index] = {
              ...nextColumns[index],
              width: size.width,
            };
          } else {
            // 说明是拖拽的子列，找到子列，设置子列宽度
            parentKey = nextColumns[index].key;
            nextColumns[index].children?.forEach((child) => {
              if (child.key === key) {
                child.width = size.width;
              }
            });
          }

          onColumnsWidthChange({
            parentKey,
            key,
            width: size.width,
          });
          onSaveLayoutConfig();

          return nextColumns;
        });
      };
    },
    [onColumnsWidthChange, onSaveLayoutConfig],
  );

  const formatColumns = useMemo(
    () =>
      [
        ...(propsColumns ?? []),
        {
          key: PLACEHOLDER,
          fixed: 'right',
          // placeholder 极限情况下始终会有宽度问题
          className: '!p-0',
        } as TableColumnType<RecordType>,
      ].map((col, index) => ({
        ...col,
        children: col.children?.map((child) => {
          const { onHeaderCell: customOnHeaderCell } = child;
          return {
            ...child,
            onHeaderCell: resizableHeader
              ? (column: { width: number }) => {
                  const customOnHeaderCellProps = customOnHeaderCell?.(column);
                  return {
                    width: column.width,
                    onResize: handleResize(index, child.key),
                    ...customOnHeaderCellProps,
                  };
                }
              : customOnHeaderCell,
          };
        }),
        onHeaderCell: (column: { width: number }) => {
          const { onHeaderCell: customOnHeaderCell } = col;
          const customOnHeaderCellProps = customOnHeaderCell?.(column);
          // 当前是父级表头，且相邻的下一个column也是父级表头
          if (col.children) {
            const nextColumn = propsColumns[index + 1];
            if (nextColumn && nextColumn.children) {
              // 标识分组父级表头
              return { showGroupSeparator: true, ...customOnHeaderCellProps };
            }
          } else {
            if (resizableHeader) {
              return {
                width: column.width,
                onResize: handleResize(index, col.key),
                ...customOnHeaderCellProps,
              };
            }
          }
          return { ...customOnHeaderCellProps };
        },
        // ellipsis为true时，表格布局将变成 tableLayout="fixed"
        ellipsis: isUndefined(col.ellipsis) ? true : col.ellipsis,
      })) as TableColumnType<RecordType>[],
    [handleResize, propsColumns, resizableHeader],
  );

  useEffect(() => {
    setTableColumns(formatColumns);
  }, [formatColumns]);

  const resizableComponents = useMemo(() => {
    return {
      header: {
        cell: ResizableTitle,
      },
    };
  }, []);

  // const components = useMemo(() => {
  //   return resizableHeader ? resizableComponents : undefined;
  // }, [resizableHeader, resizableComponents]);

  return {
    columns: tableColumns,
    /** 因为要优化分组表头样式，因此始终改写header.cell */
    components: resizableComponents,
    className: styles.table,
  };
};
