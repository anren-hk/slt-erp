// 铺货相关枚举
/**
 * 批量铺货状态
 */
export enum DistributionStatus {
  铺货中 = 1,
  全部成功 = 2,
  部分成功 = 3,
  全部失败 = 4,
}

/** 上/下架状态 */
export enum ListingStatus {
  上架中 = 1,
  全部成功 = 2,
  部分成功 = 3,
  全部失败 = 4,
  下架中 = 5,
  处理中 = 6,
}

/**
 * 单个商品铺货状态
 */
export enum DistributionItemStatus {
  铺货失败 = 0,
  铺货成功 = 1,
}

export enum UpdateDistributionItemStatus {
  更新失败 = 0,
  更新成功 = 1,
}

export enum DistributionOperationType {
  新增铺货 = 1,
  更新铺货 = 2,
  更新主图 = 3,
  更新详情图 = 4,
}
