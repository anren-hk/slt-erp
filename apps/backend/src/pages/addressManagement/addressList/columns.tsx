import type { TableColumnType } from '@slt/base-ui';
import { ColumnWidth } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import { AddAddress } from '../addAddress/AddAddress';
import { OperateType } from '../types';

export const getColumns = (props: {
  onReload: () => void;
}): TableColumnType<CommonRecord>[] => {
  const { onReload } = props;
  return [
    {
      width: ColumnWidth.Action,
      title: '行政区划名称',
      dataIndex: 'addressName',
      key: 'addressName',
    },
    {
      width: ColumnWidth.Action,
      title: '行政区划编码',
      dataIndex: 'addressCode',
      key: 'addressCode',
    },
    {
      width: ColumnWidth.Action,
      title: '行政区划类型',
      dataIndex: 'typeCaption',
      key: 'typeCaption',
    },
    // {
    //   fixed: 'right',
    //   width: ColumnWidth.Action,
    //   title: '操作',
    //   key: 'nodeId',
    //   dataIndex: 'nodeId',
    //   render: (val) => (
    //     <AddAddress type={OperateType.Edit} nodeId={val} onReload={onReload} />
    //   ),
    // },
  ];
};
