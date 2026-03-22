import type { MarketQueryCheckableItem } from '@/components/biz';

export const defaultPagination = {
  current: 1,
  pageSize: 18,
  total: 0,
  showSizeChanger: true,
  showQuickJumper: true,
  pageSizeOptions: [18, 36, 54, 72, 90],
};

export const serviceOptions: Array<MarketQueryCheckableItem> = [
  { label: '可在线支付', value: 'supportOnlinePay' },
  { label: '支持售后', value: 'afterSaleSupport' },
];
