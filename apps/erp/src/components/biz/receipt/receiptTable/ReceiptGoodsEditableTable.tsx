import { forwardRef, type ForwardedRef, type LegacyRef } from 'react';
import { EditableTable } from '@slt/base-ui';
import type {
  EditableTableColumnType,
  EditableTableProps,
  EditableTableRef,
  RcTableReference,
} from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import type { ExpandTableCommonProps } from '../types';
import { useExpandTable } from './useExpandTable';

type ReceiptGoodsEditableTableProps<RecordType extends CommonRecord> =
  ExpandTableCommonProps & EditableTableProps<RecordType>;

/**单据商品编辑表格，展开/收起需配合hook-useTableExpandSubList使用*/
const ReceiptGoodsEditableTableComponent = <RecordType extends CommonRecord>(
  props: ReceiptGoodsEditableTableProps<RecordType>,
  ref: ForwardedRef<EditableTableRef>,
) => {
  const { showIndex, rowNoIdx = 1, ...rest } = props;

  const { formatTableColumns, formatDataSource } = useExpandTable({
    showIndex,
    rowNoIdx,
  });

  const handleFormatColumns = (
    columns?: EditableTableColumnType<RecordType>[],
  ) => {
    return columns
      ? (formatTableColumns(columns) as EditableTableColumnType<RecordType>[])
      : [];
  };

  return (
    <EditableTable
      {...rest}
      ref={ref as LegacyRef<RcTableReference> | undefined}
      formatColumns={handleFormatColumns}
      formatDataSource={formatDataSource}
    />
  );
};

export const ReceiptGoodsEditableTable = forwardRef(
  ReceiptGoodsEditableTableComponent,
) as <T extends CommonRecord>(
  props: ReceiptGoodsEditableTableProps<T>,
) => ReturnType<typeof ReceiptGoodsEditableTableComponent>;
