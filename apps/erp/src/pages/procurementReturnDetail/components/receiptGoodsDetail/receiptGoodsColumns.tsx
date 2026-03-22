import type { PurchaseBillDetailDTO } from '@/pages/procurementReturnMgmt/types';
import { createCostAuthColumn } from '@/utils/globalAuth';
import type { TableColumnType } from '@slt/base-ui';
import { ColumnWidth } from '@slt/base-ui';

export const getReceiptGoodsColumns = (props: {
  expandColumn: TableColumnType<PurchaseBillDetailDTO>;
  openTaxRate?: boolean;
  costVisible: boolean;
}): TableColumnType<PurchaseBillDetailDTO>[] => {
  const { expandColumn, openTaxRate, costVisible } = props;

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
      title: '商品名称',
      dataIndex: 'goodsName',
      key: 'goodsName',
    },
    {
      width: ColumnWidth.Remark,
      title: '商品编码',
      dataIndex: 'goodsCode',
      key: 'goodsCode',
    },
    {
      width: ColumnWidth.Remark,
      title: '规格名称',
      dataIndex: 'skuName',
      key: 'skuName',
    },
    {
      width: ColumnWidth.Remark,
      title: '规格编码',
      dataIndex: 'skuCode',
      key: 'skuCode',
    },
    {
      title: 'ISBN',
      key: 'isbn',
      dataIndex: 'isbn',
      width: ColumnWidth.Remark,
    },
    {
      title: '出版社',
      key: 'publisherName',
      dataIndex: 'publisherName',
      width: ColumnWidth.Remark,
    },
    {
      title: '定价',
      key: 'pricingPrice',
      dataIndex: 'pricingPrice',
      width: ColumnWidth.Remark,
    },
    {
      title: '品牌',
      key: 'brandName',
      dataIndex: 'brandName',
      width: ColumnWidth.Remark,
    },
    {
      width: ColumnWidth.Remark,
      title: '入库数量',
      dataIndex: 'purchaseQty',
      key: 'purchaseQty',
    },
    {
      width: ColumnWidth.Remark,
      title: '未退货数量',
      dataIndex: 'returnableNum',
      key: 'returnableNum',
    },
    {
      width: ColumnWidth.Remark,
      title: '已退货数量',
      dataIndex: 'returnNum',
      key: 'returnNum',
    },
    createCostAuthColumn(
      {
        width: ColumnWidth.Remark,
        title: openTaxRate ? '单价' : '折后单价',
        dataIndex: 'discountCostAmount',
        key: 'discountCostAmount',
      },
      costVisible,
    ),
    {
      width: ColumnWidth.Action,
      title: '明细备注',
      dataIndex: 'remark',
      key: 'remark',
    },
  ];
};
