import type { CommonSelectEnum } from '@slt/utils';

export type FormValue = {
  /** 单据编号 */
  billNo?: string;
  /** 供应商名称 */
  supplierId?: CommonSelectEnum<string>;
};
