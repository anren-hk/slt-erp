import type { RowSelectionType } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import type { SelectionModalPanelConfig } from '../selectionModal/types';
import type { BizTableProps, TableSelectedData } from '../table/types';

export type CrossPageSelectTableProps<
  DataType extends CommonRecord,
  ParamsType extends CommonRecord,
> = {
  wrapperClassName?: string;
  bizTable: BizTableProps<DataType, ParamsType>;
  /** 侧边栏 */
  panel: SelectionModalPanelConfig<DataType> | false;
  selectionType?: RowSelectionType;
  /**点击行选中/取消选中
   * @default false
   */
  checkOnRow?: boolean;
  wrapperDomHeight?: number;
  clearSelectedRowsWhenPageSizeChange?: boolean;
};

export type CrossPageSelectTableRef<DataType extends CommonRecord> = {
  getSelectedRowData: () => TableSelectedData<DataType>;
  setSelectedRows: (newVals: Array<DataType>) => void;
  getWrapperDomHeight: () => number | undefined;
};
