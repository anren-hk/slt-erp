import type { TableColumnType } from '@slt/base-ui';
import { ColumnWidth } from '@slt/base-ui';
import { decimalSupplementZero, type CommonRecord } from '@slt/base-utils';
import { PLACEHOLDER } from '@slt/utils';
import { isNil } from 'lodash-es';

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
      width: ColumnWidth.Remark,
      title: '数量',
      dataIndex: 'stock',
      key: 'stock',
    },
    {
      width: ColumnWidth.Remark,
      title: '成本单价',
      dataIndex: 'costAmount',
      key: 'costAmount',
      render: (value: string) => {
        // 如果不是number，原样显示
        return isNaN(Number(value))
          ? value
          : decimalSupplementZero(Number(value), 4);
      },
    },
    {
      width: ColumnWidth.Remark,
      title: '成本金额',
      dataIndex: 'totalAmount',
      key: 'totalAmount',
    },
    {
      width: ColumnWidth.Action,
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
