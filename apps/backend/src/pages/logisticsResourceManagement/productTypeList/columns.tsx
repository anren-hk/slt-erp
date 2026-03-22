import type { EditableTableProps } from '@slt/base-ui';
import { ColumnWidth, Switch } from '@slt/base-ui';
import type { ProductTypeItemDTO } from '@slt/services';
import { AddProductType } from './components/addProductType/AddProductType';

export const getColumns = (props: {
  waybillCodeId?: string;
  onEnable: (id: string, value: boolean) => void;
  onReload: () => void;
}): EditableTableProps<ProductTypeItemDTO>['columns'] => {
  const { waybillCodeId, onEnable, onReload } = props;
  return [
    {
      width: ColumnWidth.Remark,
      title: '产品类型名称',
      dataIndex: 'productName',
      key: 'productName',
    },
    {
      width: ColumnWidth.Remark,
      title: '产品类型代码',
      dataIndex: 'productCode',
      key: 'productCode',
    },
    {
      width: ColumnWidth.Remark,
      title: '启用状态',
      dataIndex: 'enable',
      key: 'enable',
      render: (val, record) => {
        const { id } = record;
        return (
          <Switch
            checked={Boolean(val)}
            onChange={(value) => onEnable(id, value)}
            enableAuthId="2086"
            disuseAuthId="2086"
          />
        );
      },
    },
    {
      width: ColumnWidth.Action,
      title: '更新时间',
      dataIndex: 'gmtModified',
      key: 'gmtModified',
    },
    {
      fixed: 'right',
      width: ColumnWidth.Action,
      title: '操作',
      key: 'action',
      render: (val, record) => {
        const { id } = record;
        return (
          <AddProductType
            authId="2086"
            id={id}
            detailInfo={record}
            waybillCodeId={waybillCodeId}
            onReload={onReload}
          />
        );
      },
    },
  ];
};
