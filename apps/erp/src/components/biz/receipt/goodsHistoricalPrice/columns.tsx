import type { TableColumnType } from '@slt/base-ui';
import type { StockPurchaseBillQueryHistoryPurchasePriceVO } from '@slt/services';

export const columns: TableColumnType<StockPurchaseBillQueryHistoryPurchasePriceVO>[] =
  [
    {
      width: 'time',
      title: '采购时间',
      key: 'billDateTime',
    },
    {
      title: '供应商',
      key: 'supplierName',
    },
    {
      title: '折后单价',
      key: 'discountCostAmount',
    },
    {
      title: '折前单价',
      key: 'costAmount',
    },
    {
      title: '折扣',
      key: 'discount',
    },
    {
      title: '采购数量',
      key: 'purchaseQty',
    },
  ];
