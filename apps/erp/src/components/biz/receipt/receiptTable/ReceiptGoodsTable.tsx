import { useMemo } from 'react';
import { Table, type TableColumnType, type TableProps } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import type { ExpandTableCommonProps } from '../types';
import { useExpandTable } from './useExpandTable';

type ReceiptGoodsTableProps<RecordType> = ExpandTableCommonProps &
  TableProps<RecordType> & {
    dataSource: RecordType[];
  };

/**单据商品表格，展开/收起需配合hook-useTableExpandSubList使用*/
export const ReceiptGoodsTable = <RecordType extends CommonRecord>(
  props: ReceiptGoodsTableProps<RecordType>,
) => {
  const { showIndex, rowNoIdx = 1, columns, dataSource, ...rest } = props;

  const { formatTableColumns, formatDataSource } = useExpandTable({
    showIndex,
    rowNoIdx,
  });

  const tableColumns = useMemo(
    () => formatTableColumns(columns) as TableColumnType<RecordType>[],
    [columns, formatTableColumns],
  );

  const newDataSource = useMemo(
    () => formatDataSource(dataSource),
    [dataSource, formatDataSource],
  );

  return <Table {...rest} columns={tableColumns} dataSource={newDataSource} />;
};
