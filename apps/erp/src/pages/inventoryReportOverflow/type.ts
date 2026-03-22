import type { FormatLabelInValueSaveParams } from '@/utils/types';
import type { LossSpillBillDetailList } from '@slt/services';
import type { Dayjs } from 'dayjs';

export type InventoryCheckInfoProps = {
  type: string;
  id?: string;
};

export type LossSpillBillDetailListDTO = Partial<LossSpillBillDetailList> & {
  uid: string;
  /**是否是子商品 */
  isChild?: boolean;
  /**子商品展开/收起 */
  expand?: boolean;
  [key: string]: any;
};

export type BottomViewProps = {
  /**单据id */
  billId?: string;
  /** 控制刷新 */
  refresh?: boolean;
};

export enum CostAmountSetType {
  '自动设置' = 1,

  '手动设置' = 2,
}

export type InventoryReportOverflowFormValues = FormatLabelInValueSaveParams & {
  billNo?: string;
  remark?: string;
  departmentId?: string[];
  billDateTime?: Dayjs;
  goodsList?: LossSpillBillDetailListDTO[];
};
