import type { StrOption } from '@slt/base-ui';
import type { LossSpillBillDetailList } from '@slt/services';
import type { Dayjs } from 'dayjs';

export type InventoryCheckInfoProps = {
  type: string;
  id?: string;
};

export type LossSpillBillDetailListDTO = LossSpillBillDetailList & {
  uid: string;
  /**是否是子商品 */
  isChild?: boolean;
  /**子商品展开/收起 */
  expand?: boolean;
  [key: string]: any;
};

export type BottomViewProps = {
  /**采购入库单id */
  billId?: string;
};

export enum CheckType {
  '编辑' = 1,
  '删除' = 2,
}

export type LossSpillBillFormValues = {
  billNo?: string;
  billDateTime?: Dayjs;
  transferOutBillId?: string;
  transferOutBillNo?: string;
  outWarehouseId?: StrOption;
  inWarehouseId?: StrOption;
  salesManId?: StrOption;
  departmentId?: string[];
  remark?: string;
  goodsList?: LossSpillBillDetailListDTO[];
};
