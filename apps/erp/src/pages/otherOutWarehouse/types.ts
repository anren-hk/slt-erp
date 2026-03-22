import type {
  BasicFormValues,
  BasicPurchaseBillDetailDTO,
  ReceiveInfoValues,
  TransferBillDetailListVO,
} from '@slt/services';

export enum TabsType {
  /**单据明细 */
  ReceiptDetail = '1',
  /**操作日志 */
  OperateLog = '2',
}

export const tabsTypeOptions = [
  {
    label: '单据明细',
    key: TabsType.ReceiptDetail,
  },
  {
    label: '操作日志',
    key: TabsType.OperateLog,
  },
];

export type BottomViewProps = {
  /**采购入库单id */
  billId?: string;
  refresh?: boolean;
};

export type InventoryGoodsPriceAdjustInfoProps = {
  type: string;
  id?: string;
  getWarehouseIsCloud: (v: string) => Promise<void>;
};

export type BasicPurchaseBillDetailListDTO = BasicPurchaseBillDetailDTO & {
  uid: string;
  /**是否是子商品 */
  isChild?: boolean;
  /**子商品展开/收起 */
  expand?: boolean;
  [key: string]: any;
};

export type ReceiptDetailProps = {
  /**采购入库单id */
  billId?: string;
  /** 控制刷新 */
  refresh?: boolean;
};

export type FormAddEditDetailValues = BasicFormValues & {
  transferBillDetailList: (TransferBillDetailListVO & ExtraTableValues)[];
  goodsList: TransferBillDetailListVO[];
} & ReceiveInfoValues;

export type ExtraTableValues = {
  id?: string;
  goodsNo?: string;
  goodsSkuName?: string;
  goodsSkuNo?: string;
  goodsSpuId: string;
  goodsSkuId?: string;
};

export enum CheckType {
  '编辑' = 1,
  '删除' = 2,
}

export type OtherOutWarehouseListFormValue = BasicFormValues;

export enum ShippingMethod {
  '物流发货' = 1,
  '自提' = 2,
  '上门取件' = 3,
}

export enum CostAmountSetType {
  '自动设置' = 1,
  '手动设置' = 2,
}
