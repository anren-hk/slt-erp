export enum TabsType {
  /**商品信息 */
  GoodsInfo = '1',
  /**收货人信息 */
  ReceiverInfo = '2',
  /**操作日志 */
  OperateLog = '3',
}

export const tabsTypeOptions = [
  {
    label: '商品信息',
    key: TabsType.GoodsInfo,
  },
  {
    label: '收货人信息',
    key: TabsType.ReceiverInfo,
  },
  {
    label: '操作日志',
    key: TabsType.OperateLog,
  },
];

/**日期类型 */
export const dateTypeOptions = [
  {
    key: '下单时间',
    value: 'orderCreateTime',
  },
  {
    key: '付款时间',
    value: 'payTime',
  },
  {
    key: '发货时间',
    value: 'deliveryTime',
  },
];

/**付款状态 */
export const payStatusOptions = [
  {
    key: '未付款',
    value: '1',
  },
  {
    key: '部分付款',
    value: '2',
  },
  {
    key: '已付款',
    value: '3',
  },
];

/**转单方式 */
export const transferTypeOptions = [
  {
    key: '自动转单',
    value: '1',
  },
  {
    key: '手动转单',
    value: '2',
  },
];

/**转单状态 */
export const transferStatusOptions = [
  {
    key: '等待转单',
    value: '0',
  },
  {
    key: '转单成功',
    value: '1',
  },
  {
    key: '转单失败',
    value: '2',
  },
  {
    key: '无需转单',
    value: '3',
  },
];

export const shopeCodeOptions = [
  {
    key: '店铺规格编码',
    value: 'platformSkuCodeList',
  },
  {
    key: '店铺商品编码',
    value: 'platformGoodsCodeList',
  },
];

export const shopIdOptions = [
  {
    key: '店铺商品ID',
    value: 'platformGoodsIdList',
  },
  {
    key: '店铺规格ID',
    value: 'platformSkuIdList',
  },
];
