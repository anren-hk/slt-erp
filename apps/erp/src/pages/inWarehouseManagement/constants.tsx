import { BillBusinessType, BillTypeEnum, enumToOptions } from '@slt/utils';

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

export const initialAmount = {
  costAmount: 0,
  totalAmount: 0,
  discountCostAmount: 0,
  discountTotalAmount: 0,
};

/**默认线下采购 */
export const defaultBusinessType = BillBusinessType.采购入库单采购;

export const billTypeOptions = enumToOptions(BillTypeEnum);
