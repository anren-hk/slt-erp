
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
