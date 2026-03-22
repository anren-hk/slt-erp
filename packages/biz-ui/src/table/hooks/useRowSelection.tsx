import { type TableProps } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import { uniqBy } from 'lodash-es';
import { useCallback, useMemo, useState } from 'react';
import type { InternalRowSelection, TableSelectedData } from '../types';

interface UseRowSelectionProps<DTO> {
  rowSelection?: InternalRowSelection<DTO>;
  rowKey: TableProps<DTO>['rowKey'];
  /**
   * @default false
   */
  hasSummary?: boolean;
}

export const useRowSelection = <DTO extends CommonRecord>(
  props: UseRowSelectionProps<DTO>,
) => {
  const {
    rowSelection: propsRowSelection,
    rowKey: propsRowKey,
    hasSummary = false,
  } = props;

  const [selectedData, setSelectedData] = useState<TableSelectedData<DTO>>({
    selectedRowKeys: [],
    selectedRows: [],
  });

  const getRowKeyValue = useCallback(
    (record: DTO): string => {
      if (typeof propsRowKey === 'function') {
        return String(propsRowKey(record));
      }
      return String(record[propsRowKey as keyof DTO]);
    },
    [propsRowKey],
  );

  const updateRows = useCallback(
    (oldRows: DTO[], newRows: DTO[], selected: boolean) => {
      let selectedRows: DTO[] = [];
      if (selected) {
        selectedRows = uniqBy([...oldRows, ...newRows], (row) =>
          getRowKeyValue(row),
        );
      } else {
        selectedRows = oldRows.filter(
          (row) =>
            !newRows.some(
              (newRow) => getRowKeyValue(newRow) === getRowKeyValue(row),
            ),
        );
      }

      return {
        selectedRows,
        selectedRowKeys: selectedRows.map((row) => getRowKeyValue(row)),
      };
    },
    [getRowKeyValue],
  );

  const onSelect = useCallback(
    (record: DTO, selected: boolean) => {
      if (propsRowSelection?.type === 'radio') {
        setSelectedData({
          selectedRowKeys: [getRowKeyValue(record)],
          selectedRows: [record],
        });
      } else {
        setSelectedData((prev) =>
          updateRows(prev.selectedRows, [record], selected),
        );
      }
    },
    [getRowKeyValue, propsRowSelection?.type, updateRows],
  );

  const onSelectAll = useCallback(
    (selected: boolean, selectedRows: DTO[], changeRows: DTO[]) => {
      setSelectedData((prev) =>
        updateRows(prev.selectedRows, changeRows, selected),
      );
    },
    [updateRows],
  );

  const rowSelection = useMemo(
    (): InternalRowSelection<DTO> => ({
      selectedRowKeys: selectedData.selectedRowKeys,
      onSelect,
      fixed: true,
      onSelectAll,
      columnWidth: hasSummary ? 42 : 30,
      ...propsRowSelection,
    }),
    [
      onSelect,
      onSelectAll,
      propsRowSelection,
      selectedData.selectedRowKeys,
      hasSummary,
    ],
  );

  const getSelectedRowData = useCallback(() => {
    return selectedData;
  }, [selectedData]);

  const setSelectedRowData = useCallback(
    (rows: TableSelectedData<DTO>['selectedRows']) => {
      setSelectedData({
        selectedRowKeys: rows.map((row) => getRowKeyValue(row)),
        selectedRows: rows,
      });
    },
    [getRowKeyValue],
  );

  return {
    rowSelection: !propsRowSelection ? undefined : rowSelection,
    selectedData,
    getSelectedRowData,
    setSelectedRowData,
  };
};
