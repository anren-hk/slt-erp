/**日期类型 */
export const dateTypeOptions = [
  {
    value: 'createTime',
    label: '登记时间',
  },
  {
    value: 'updateTime',
    label: '更新时间',
  },
];

/**线上交易状态 */
export const tradeStatusOptions = [
  {
    label: '待付款',
    value: 1,
  },
  {
    label: '部分付款',
    value: 2,
  },
  {
    label: '已付款待发货',
    value: 3,
  },
  {
    label: '部分发货',
    value: 4,
  },
  {
    label: '已发货',
    value: 5,
  },
  { label: '交易成功', value: 6 },
  {
    label: '交易关闭',
    value: 7,
  },
];

/**订单来源 */
export const receiptStatus = [
  {
    label: '未收货',
    value: '0',
  },
  {
    label: '已收货',
    value: '1',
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
