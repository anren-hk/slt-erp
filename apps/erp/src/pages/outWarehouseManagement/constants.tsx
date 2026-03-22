import { BillBusinessType, OrderBillBusinessType } from '@slt/utils';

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

/**默认线下业务 */
export const defaultBusinessType = BillBusinessType.销售出库单线下;

/**收货信息字段 */
export const receiverInfoColumns = [
  {
    title: '收件人姓名',
    dataIndex: 'consigneeName',
    key: 'consigneeName',
  },
  {
    title: '收件人手机',
    dataIndex: 'consigneePhone',
    key: 'consigneePhone',
  },
  {
    title: '省',
    dataIndex: 'consigneeProvince',
    key: 'consigneeProvince',
  },
  {
    title: '市',
    dataIndex: 'consigneeCity',
    key: 'consigneeCity',
  },
  {
    title: '区',
    dataIndex: 'consigneeArea',
    key: 'consigneeArea',
  },
  {
    title: '街道',
    dataIndex: 'consigneeTown',
    key: 'consigneeTown',
  },
  {
    title: '详细地址',
    dataIndex: 'consigneeDetailAddress',
    key: 'consigneeDetailAddress',
  },
];
