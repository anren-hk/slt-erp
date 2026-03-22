/**同步线上发货状态 */
export const saleStatusOptions = [
  {
    label: '在售',
    value: 1,
    key: '在售',
  },
  {
    label: '下架',
    value: 2,
    key: '下架',
  },
];
/**同步方式 */
export const stockSyncTypeOptions = [
  {
    label: '自动',
    value: 1,
    key: '自动',
  },
  {
    label: '手动',
    value: 2,
    key: '手动',
  },
];

/**日期类型 */
export const dateTypeOptions = [
  {
    key: '最近同步时间',
    value: 'lastSyncTime',
  },
];

/**物流单号 */
export const OnOrCloseOptions = [
  {
    key: '开启',
    value: 1,
  },
  {
    key: '关闭',
    value: 0,
  },
];
export const SuccessOrFailOptions = [
  {
    key: '成功',
    value: 1,
  },
  {
    key: '失败',
    value: 2,
  },
];

/***业务类型: 同步库存 商品上架 商品下架**/
export const BusinessTypeOptions = [
  {
    key: '同步库存',
    value: 1,
  },
  {
    key: '商品上架',
    value: 2,
  },
  {
    key: '商品下架',
    value: 3,
  },
];
