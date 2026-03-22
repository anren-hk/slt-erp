import { Table as AntdTable } from 'antd';
import { TableComponent } from './Table';

type CompoundedComponent = typeof TableComponent & {
  Summary: typeof AntdTable.Summary;
};

const Table = TableComponent as CompoundedComponent;

Table.Summary = AntdTable.Summary;

export { Table };

export const TableExpandColumn = AntdTable.EXPAND_COLUMN;

export { useLayoutChange } from './hooks/useLayoutChange';
export {
  getLayoutConfigById,
  setLayoutConfigById,
  type LayoutConfigItem,
  type OrderStructure,
  type NestedStructure,
} from './utils/layoutConfigStore';
