import type { CommonRecord } from '@slt/base-utils';

export type AccountDetailListProps = {
  /** 是否为预付款 */
  isAdvancePayment: boolean;
  /** 点击table row */
  clickedRow?: CommonRecord;
};
