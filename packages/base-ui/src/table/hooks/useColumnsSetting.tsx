import { useCallback, useEffect, useMemo, useState, useRef } from 'react';
import type { TableColumnType, TableProps } from '../types';
import { formatColumnsSetting } from '../utils/formatColumnsSetting';
import { PLACEHOLDER, ROW_INDEX } from '../utils/constant';
import type { SettingDataType } from '../components/columnsSetting/type';
import { ColumnsSetting } from '../components/columnsSetting/ColumnsSetting';
import { compareColumns } from '../utils/compareColumns';
import { useLayoutChange } from './useLayoutChange';
import { convertVisibleToHidden } from '../utils/formatColumns';

export const useColumnsSetting = <RecordType,>(
  props: Pick<
    TableProps<RecordType>,
    'id' | 'columnsSetting' | 'resizableHeader'
  >,
  propsColumns: TableColumnType<RecordType>[],
): { columns: TableColumnType<RecordType>[] } => {
  const { id, columnsSetting = true, resizableHeader } = props;

  // 从 columnsSetting 中获取 onSave 回调，使用 ref 保持引用稳定
  const onSaveCallback =
    typeof columnsSetting === 'object' ? columnsSetting?.onSave : undefined;
  const onSaveCallbackRef = useRef(onSaveCallback);
  onSaveCallbackRef.current = onSaveCallback;

  const formattedColumns = useMemo(() => {
    return convertVisibleToHidden(propsColumns);
  }, [propsColumns]);

  // 拿到rowIndex列，及rowIndex列的索引
  const { rowIndexColumn, rowIndexColumnIndex } = useMemo(() => {
    const rowIndexColumnIndex = formattedColumns.findIndex(
      (col) => col.key === ROW_INDEX,
    );
    return {
      rowIndexColumn:
        rowIndexColumnIndex !== -1
          ? formattedColumns[rowIndexColumnIndex]
          : undefined,
      rowIndexColumnIndex,
    };
  }, [formattedColumns]);

  const placeholderColumn = useMemo(() => {
    return formattedColumns.find((col) => col.key === PLACEHOLDER);
  }, [formattedColumns]);

  const { needSettingColumns, noNeedSettingColumns } = useMemo(() => {
    const noNeedSettingColumns: (TableColumnType<RecordType> & {
      index: number;
    })[] = [];
    const needSettingColumns = formattedColumns.filter((col, index) => {
      // needColumnSetting 默认true
      const needColumnSetting = col.needColumnSetting ?? true;
      if (!needColumnSetting) {
        noNeedSettingColumns.push({ ...col, index });
      }
      return (
        col.key !== ROW_INDEX && col.key !== PLACEHOLDER && needColumnSetting
      );
    });
    return {
      noNeedSettingColumns,
      needSettingColumns,
    };
  }, [formattedColumns]);

  const [columns, setColumns] =
    useState<TableColumnType<RecordType>[]>(needSettingColumns);

  const {
    onColumnsHiddenChange,
    onColumnsNameChange,
    onColumnsFixedChange,
    onColumnsOrderChange,
    onSaveLayoutConfig,
  } = useLayoutChange(id);

  const handleSave = useCallback(
    (settingData: SettingDataType[]) => {
      const { columnsHidden, columnsName, columnsFixed, columnsOrder } =
        compareColumns(needSettingColumns, settingData);

      onColumnsHiddenChange(columnsHidden);
      onColumnsNameChange(columnsName);
      onColumnsFixedChange(columnsFixed);
      onColumnsOrderChange(columnsOrder);

      // 保存布局配置
      onSaveLayoutConfig();

      // 保存的时候，将用户原列数据做一下转换
      const formattedColumns = formatColumnsSetting(id, needSettingColumns);

      setColumns(formattedColumns);

      onSaveCallbackRef.current?.();
    },
    [
      needSettingColumns,
      onColumnsHiddenChange,
      onColumnsNameChange,
      onColumnsFixedChange,
      onColumnsOrderChange,
      onSaveLayoutConfig,
      id,
    ],
  );

  useEffect(() => {
    // 开启了列设置，需要从配置中读取用户列配置，通过用户列配置对原columns数据做一下转换
    if (columnsSetting || resizableHeader) {
      setColumns(formatColumnsSetting(id, needSettingColumns));
    } else {
      setColumns(needSettingColumns);
    }
  }, [columnsSetting, id, needSettingColumns, resizableHeader]);

  const mergedColumns = useMemo(() => {
    const finalColumns: TableColumnType<RecordType>[] = [];

    finalColumns.push(...columns);

    // 先还原no need setting columns
    noNeedSettingColumns.forEach((col) => {
      finalColumns.splice(col.index, 0, col);
    });

    // 再还原rowIndex列
    if (rowIndexColumn) {
      // 因为rowIndex不一定在第一个，改为按索引插入
      finalColumns.splice(rowIndexColumnIndex, 0, {
        width: 'rowIndex',
        className: 'justify-center',
        align: 'center',
        fixed: true,
        ...rowIndexColumn,
        ...(columnsSetting
          ? {
              titleRender: () => (
                <ColumnsSetting<RecordType>
                  originalColumns={needSettingColumns}
                  columns={columns}
                  footerLeftRender={
                    typeof columnsSetting === 'object'
                      ? columnsSetting.footerLeftRender
                      : undefined
                  }
                  handleSave={handleSave}
                />
              ),
            }
          : {}),
      });
    }

    if (placeholderColumn) {
      finalColumns.push(placeholderColumn);
    }

    return finalColumns;
  }, [
    columns,
    rowIndexColumn,
    placeholderColumn,
    rowIndexColumnIndex,
    columnsSetting,
    needSettingColumns,
    noNeedSettingColumns,
    handleSave,
  ]);

  const finalColumns = useMemo(() => {
    return columnsSetting || resizableHeader ? mergedColumns : formattedColumns;
  }, [columnsSetting, resizableHeader, mergedColumns, formattedColumns]);

  return { columns: finalColumns };
};
