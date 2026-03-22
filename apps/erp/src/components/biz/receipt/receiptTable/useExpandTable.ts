import { useCallback } from 'react';
import type { EditableTableColumnType, TableColumnType } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import type { ExpandTableCommonProps } from '../types';

export const useExpandTable = (props: ExpandTableCommonProps) => {
  const { showIndex, rowNoIdx = 0 } = props;

  const formatTableColumns = useCallback(
    <T extends CommonRecord>(
      columns: TableColumnType<T>[] | EditableTableColumnType<T>[],
    ) => {
      const newColumns = [...columns];
      if (showIndex) {
        newColumns.splice(rowNoIdx, 0, {
          title: '序号',
          key: 'rowIndex',
          dataIndex: 'rowIndex',
          width: 'rowIndex',
          render: (_: string, record: T) => {
            return record.rowNo;
          },
        });
      }
      return newColumns;
    },
    [rowNoIdx, showIndex],
  );

  const formatDataSource = useCallback(
    <T extends CommonRecord>(dataSource?: T[]) => {
      /** 生成行号，保证展开收起的行号以计算了明细商品为准 */
      const newDataSource = dataSource?.map((item, idx) => {
        return {
          ...item,
          rowNo: idx + 1,
        };
      });

      return (
        newDataSource?.filter(
          (item) => item.expand || (!item.expand && !item.isChild),
        ) || []
      );
    },
    [],
  );

  return { formatTableColumns, formatDataSource };
};
