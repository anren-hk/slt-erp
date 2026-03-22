import { BillBusinessType } from '@slt/utils';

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

/**默认采购订单 */
export const defaultBusinessType = BillBusinessType.采购订单;

/**收货状态 1-待云仓处理 2-待收货 3-部分收货 4-全部收货 5-超额入库 6-已取消 */
export enum ReceiveStatus {
  待云仓处理 = 1,
  待收货 = 2,
  部分收货 = 3,
  全部收货 = 4,
  超额收货 = 5,
  终止收货 = 8,
  已取消 = 6,
}

/**云仓推送状态 */
export enum WmsPushStatus {
  /**未推送 */
  NotPushed = 0,
  /**已推送 */
  Pushed = 1,
  /**推送失败 */
  Failed = 2,
}

export const wmsPushStatusOptions = [
  {
    label: '未推送',
    value: WmsPushStatus.NotPushed,
  },
  {
    label: '已推送',
    value: WmsPushStatus.Pushed,
  },
  {
    label: '推送失败',
    value: WmsPushStatus.Failed,
  },
];
