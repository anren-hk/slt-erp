import type { BizTableRef } from '@slt/biz-ui';
import type { SaleOrderPageDTO } from '@slt/services';

export type IProps = {
  orderId?: string;
  tableRef?: React.RefObject<BizTableRef<SaleOrderPageDTO>>;
  hideTrigger?: boolean;
};
