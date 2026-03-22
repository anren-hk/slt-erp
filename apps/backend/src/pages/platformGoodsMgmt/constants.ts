/**
 * 商品上架状态
 */
export enum OnlineStatusEnum {
  '待审核' = 2,
  '上架' = 1,
  '下架' = 0,
}
export enum SearchByEnum {
  '平台管理上架商品排序' = 7,
  '平台管理下架商品排序' = 8,
  '平台管理待审核商品排序' = 9,
}

/**
 * 下架原因、异常原因
 */
export enum AbnormalReasonEnum {
  // '基础分销价≤1' = 1,
  '基础分销价＞定价' = 2,
  // '定价≤1' = 3,
  '主图模糊' = 4,
  '主图不合规' = 5,
  '主图疑似不合规' = 6,
  '资料名称不合规' = 7,
  '分销价 < 成本价（可能亏损）' = 8,
  '其他' = 9,
}

export enum ErpPublishUrlEnum {
  'boss' = 'https://boss-test.shuliantong.cn',
  'work' = 'https://work-test.shuliantong.cn',
}
