import type { FormatLabelInValueSaveParams } from '@/utils/types';
import type { LossSpillBillDetailList } from '@slt/services';
import type { Dayjs } from 'dayjs';

export type InventoryCheckInfoProps = {
  type: string;
  id?: string;
};

export type LossSpillBillDetailListDTO = LossSpillBillDetailList & {
  uid: string;
  rowIndex?: string | number;
  /**是否是子商品 */
  isChild?: boolean;
  /**子商品展开/收起 */
  expand?: boolean;
  [key: string]: any;
};

export type BottomViewProps = {
  /**采购入库单id */
  billId?: string;
  /** 控制刷新 */
  refresh?: boolean;
};

export enum CheckType {
  '编辑' = 1,
  '删除' = 2,
}

export type InventoryReportLossFormValues = FormatLabelInValueSaveParams & {
  billNo?: string;
  remark?: string;
  departmentId?: string[];
  billDateTime?: Dayjs;
  goodsList?: LossSpillBillDetailListDTO[];
};
