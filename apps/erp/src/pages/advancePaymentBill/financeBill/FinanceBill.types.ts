import type { BillTypeEnum } from '@slt/utils';

export type FinanceBillProps = {
  billType: BillTypeEnum.预收款单 | BillTypeEnum.预付款单;
};
