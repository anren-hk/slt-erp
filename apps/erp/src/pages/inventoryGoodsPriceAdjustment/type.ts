import type { FormatLabelInValueSaveParams } from '@/utils/types';
import type {
  BasicGoodsPageSkuDTO,
  LossSpillBillDetailList,
} from '@slt/services';
import type { CommonSelectEnum } from '@slt/utils';

export type BottomViewProps = {
  /**采购入库单id */
  billId?: string;
  /** 控制刷新 */
  refresh?: boolean;
};

export type InventoryGoodsPriceAdjustInfoProps = {
  type: string;
  id?: string;
};

export type InventoryGoodsPriceAdjustDetailListDTO = LossSpillBillDetailList & {
  uid: string;
  /**是否是子商品 */
  isChild?: boolean;
  /**子商品展开/收起 */
  expand?: boolean;
  /**调整前成本单价 */
  originalCostAmount?: string;
  [key: string]: any;
};

export enum OrderStatus {
  草稿 = 1, // 草稿
  已确认 = 2, // 已确认
  已取消 = 3, // 已取消
  待云仓处理 = 4, // 待云仓处理
}

export enum CostAmountSetType {
  '自动设置' = 1,

  '手动设置' = 2,
}

/**新增/编辑的库存调价单的form实例 */
export type GoodsPriceAdjustInfoForm = Omit<
  FormatLabelInValueSaveParams,
  'warehouseId' | 'departmentId'
> & {
  billNo?: string;
  warehouseId?: CommonSelectEnum<string>;
  goodsList: InventoryGoodsPriceAdjustDetailListDTO[];
  departmentId?: string[];
};

export type FlatList = BasicGoodsPageSkuDTO & {
  rowIndex: number;
  costPrice?: number;
  remark?: string;
};
