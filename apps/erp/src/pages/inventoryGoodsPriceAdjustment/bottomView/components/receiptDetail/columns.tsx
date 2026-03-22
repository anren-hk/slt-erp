import type { PurchaseBillDetailDTO } from '@/pages/inWarehouseManagement/types';
import type { TableColumnType } from '@slt/base-ui';
import { ColumnWidth } from '@slt/base-ui';

export const getColumns = (props: {
  expandColumn: TableColumnType<PurchaseBillDetailDTO>;
}): TableColumnType<PurchaseBillDetailDTO>[] => {
  const { expandColumn } = props;
  return [
    expandColumn as unknown as TableColumnType<PurchaseBillDetailDTO>,
    {
      width: 'rowIndex',
      title: '序号',
      dataIndex: 'rowIndex',
      key: 'rowIndex',
      render: (_, record, idx) => idx + 1,
    },
    {
      width: ColumnWidth.Remark,
      title: '商品编码',
      dataIndex: 'goodsCode',
      key: 'goodsCode',
    },
    {
      width: ColumnWidth.Remark,
      title: '商品名称',
      dataIndex: 'goodsName',
      key: 'goodsName',
    },
    {
      width: ColumnWidth.Remark,
      title: '规格编码',
      dataIndex: 'skuCode',
      key: 'skuCode',
    },
    {
      width: ColumnWidth.Remark,
      title: '规格名称',
      dataIndex: 'skuName',
      key: 'skuName',
    },
    {
      width: ColumnWidth.Remark,
      title: '调整后单价',
      dataIndex: 'adjustCostAmount',
      key: 'adjustCostAmount',
    },
    {
      width: ColumnWidth.Remark,
      title: '调整前单价',
      dataIndex: 'originalCostAmount',
      key: 'originalCostAmount',
    },
    {
      width: ColumnWidth.Action,
      title: '明细备注',
      dataIndex: 'remark',
      key: 'remark',
    },
  ];
};
