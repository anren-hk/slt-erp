import type { TableColumnType } from '@slt/base-ui';
import { ColumnWidth } from '@slt/base-ui';
import { type CommonRecord } from '@slt/base-utils';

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
      width: ColumnWidth.Action,
      title: '商品编码',
      dataIndex: 'goodsCode',
      key: 'goodsCode',
    },
    {
      width: ColumnWidth.Action,
      title: '商品名称',
      dataIndex: 'goodsName',
      key: 'goodsName',
    },
    {
      width: ColumnWidth.Action,
      title: '规格编码',
      dataIndex: 'skuCode',
      key: 'skuCode',
    },
    {
      width: ColumnWidth.Action,
      title: '规格名称',
      dataIndex: 'skuName',
      key: 'skuName',
    },
    {
      width: 'remark',
      title: 'ISBN',
      key: 'isbn',
      dataIndex: 'isbn',
    },
    {
      width: 'remark',
      title: '出版社',
      key: 'publisherName',
      dataIndex: 'publisherName',
    },
    {
      width: ColumnWidth.Number,
      title: '定价',
      key: 'pricingPrice',
      dataIndex: 'pricingPrice',
    },
    {
      width: 'remark',
      title: '品牌',
      key: 'brandName',
      dataIndex: 'brandName',
    },
    {
      width: ColumnWidth.Number,
      title: '数量',
      dataIndex: 'stock',
      key: 'stock',
    },
    {
      width: ColumnWidth.Number,
      title: '成本单价',
      dataIndex: 'costAmount',
      key: 'costAmount',
    },
    {
      width: ColumnWidth.Number,
      title: '成本金额',
      dataIndex: 'totalAmount',
      key: 'totalAmount',
    },
    {
      width: ColumnWidth.Remark,
      title: '明细备注',
      dataIndex: 'remark',
      key: 'remark',
    },
  ];
};

export const summaryData = [
  {
    key: 'stock',
  },
  {
    key: 'totalAmount',
    needDecimals: 2,
  },
];
