import { type BillBusinessType } from '@slt/utils';

/** 调账单业务类型 */
export type AdjustBillBusinessType =
  | BillBusinessType.应收调账
  | BillBusinessType.应付调账;
