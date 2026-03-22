import type { PurchaseBillDetailDTO } from '@/pages/purchaseOrder/types';
import type { TableColumnType } from '@slt/base-ui';

export const getColumns = (): TableColumnType<PurchaseBillDetailDTO>[] => {
  return [
    {
      width: 'rowIndex',
      title: '序号',
      key: 'rowIndex',
      render: (_, record, idx) => idx + 1,
    },
    {
      width: 'billNo',
      title: '商品编码',
      key: 'goodsCode',
    },
    {
      title: '商品名称',
      key: 'goodsName',
    },
    {
      title: '规格编码',
      key: 'skuCode',
    },
    {
      title: '规格名称',
      key: 'skuName',
    },
    {
      width: 'number',
      title: '数量',
      key: 'num',
    },
    {
      width: 'number',
      title: '成本单价',
      key: 'costAmount',
    },
    {
      width: 'number',
      title: '成本金额',
      key: 'totalCostAmount',
    },
    {
      width: 'remark',
      title: '明细备注',
      key: 'remark',
    },
  ];
};
