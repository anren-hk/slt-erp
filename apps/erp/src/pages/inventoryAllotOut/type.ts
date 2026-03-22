import type {
  LossSpillBillDetailList,
  ReceiveInfoValues,
  TransferBillDetailListVO,
} from '@slt/services';
import type { CommonSelectEnum } from '@slt/utils';

export type InventoryCheckInfoProps = {
  type: string;
  id?: string;
};

export type LossSpillBillDetailListDTO = LossSpillBillDetailList & {
  rowIndex?: number;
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

export enum DocumentStatus {
  待入库 = 1, // 待入库
  云仓处理中 = 2, // 云仓处理中
  推送失败 = 3, // 推送失败
  部分入库 = 4, // 部分入库
  全部入库 = 5, // 全部入库
  超额入库 = 6, // 超额入库
  已取消 = 7, // 已取消
}

export enum OrderStatus {
  草稿 = 1, // 草稿
  已确认 = 2, // 已确认
  已取消 = 3, // 已取消
  待云仓处理 = 4, // 待云仓处理
}

export enum ShippingMethod {
  '物流发货' = 1,
  '自提' = 2,
  '上门取件' = 3,
}

export enum AllotType {
  '出入库都不是云仓' = 0,
  '入库为云仓' = 1,
  '出库为云仓' = 2,
  '出入库都为云仓' = 3,
}

type BasicFormValues = {
  billNo?: string;
  billDateTime?: string;
  departmentId?: string[];
  sendAddressId?: CommonSelectEnum<string>[];
  billStatus: number;
  outWarehouseId?: CommonSelectEnum<string>;
  inWarehouseId?: CommonSelectEnum<string>;
  warehouseId?: CommonSelectEnum<string>;
};

type SendInfoValues = {
  /**省*/
  sendProvince?: CommonSelectEnum<string>[];
  /**城市 */
  sendCity?: CommonSelectEnum<string>[];
  /**区 */
  sendArea?: CommonSelectEnum<string>[];
  /**镇 */
  sendTown?: CommonSelectEnum<string>[];
  sendLastAddressId?: string;
};

export type FormAddEditDetailValues = BasicFormValues & {
  transferBillDetailList: TransferBillDetailListVO[];
  goodsList: TransferBillDetailListVO[];
} & ReceiveInfoValues &
  SendInfoValues;
