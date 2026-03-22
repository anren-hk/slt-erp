/**查询维度 */

export enum GroupFieldEnum {
  '按平台' = 1,
  '按店铺' = 2,
  '按日' = 3,
  '按月' = 4,
  '按商品' = 5,
  '按规格' = 6,
  '按仓库' = 7,
}

/**日期类型 */
export const dateTypeOptions = [
  {
    key: '创建时间',
    value: 'createTime',
  },
  {
    key: '下单时间',
    value: 'platOrderCreateTime',
  },
  {
    key: '付款时间',
    value: 'payTime',
  },
  {
    key: '审核时间',
    value: 'confirmTime',
  },
  {
    key: '发货时间',
    value: 'deliveryTime',
  },
];

/**标记 */
export const markOptions = [
  {
    key: '合',
    value: 1,
  },
  {
    key: '拆',
    value: 2,
  },
  {
    key: '可能亏损',
    value: 3,
  },
  {
    key: '极速代发',
    value: 4,
  },
  {
    key: '分销',
    value: 5,
  },
  {
    key: '供销',
    value: 6,
  },
  {
    key: '代销',
    value: 7,
  },
  {
    key: '待退款',
    value: 8,
  },
  {
    key: '已退款',
    value: 9,
  },
  {
    key: '换货',
    value: 10,
  },
  {
    key: '补发',
    value: 11,
  },
];

export const flagOptions = [
  {
    key: '是',
    value: 1,
  },
  {
    key: '否',
    value: 0,
  },
];
