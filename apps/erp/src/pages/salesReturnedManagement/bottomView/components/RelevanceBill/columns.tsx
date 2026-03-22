import type { TableColumnType } from '@slt/base-ui';
import { ColumnWidth } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';

export const getColumns = (props: {
  expandColumn: TableColumnType<CommonRecord>;
}): TableColumnType<CommonRecord>[] => {
  const { expandColumn } = props;
  return [
    ...[expandColumn || {}],
    {
      width: 'rowIndex',
      title: '序号',
      dataIndex: 'rowIndex',
      key: 'rowIndex',
      render: (_, record, idx) => idx + 1,
    },
    {
      width: ColumnWidth.Remark,
      title: '单据编号',
      dataIndex: 'billNo',
      key: 'billNo',
    },
    {
      width: ColumnWidth.Time,
      title: '单据日期',
      dataIndex: 'billDateTime',
      key: 'billDateTime',
    },
    {
      width: ColumnWidth.Remark,
      title: '单据类型',
      dataIndex: 'billTypeText',
      key: 'billTypeText',
    },
    {
      width: ColumnWidth.Remark,
      title: '业务类型',
      dataIndex: 'businessTypeText',
      key: 'businessTypeText',
    },
    {
      width: ColumnWidth.Remark,
      title: '业务员',
      dataIndex: 'salesManName',
      key: 'salesManName',
    },
    {
      width: ColumnWidth.Remark,
      title: '部门',
      dataIndex: 'departmentName',
      key: 'departmentName',
    },
    {
      width: ColumnWidth.Remark,
      title: '备注',
      dataIndex: 'remark',
      key: 'remark',
    },
  ];
};
