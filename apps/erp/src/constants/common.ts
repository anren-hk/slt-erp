/** 屏幕最小宽度 */
export const pageContainerMinWidth = 1280;

/**
 * 错误码白名单
 * @description 错误码为3001、3002、3003时，不进行错误提示
 * * 3001-资料编码重复
 * * 3002-资料编码在商品信息中已存在
 * * 3003-资料编码在下游分销商品中已存在
 */
export const errorcodeWhiteList = [3001, 3002, 3003];

/** 发货时间枚举 */
export enum DeliveryTime {
  '24h' = 24,
  '48h' = 48,
  '72h' = 72,
  '7天' = 168,
  '15天' = 360,
  '30天' = 720,
}

/**首页弹窗打开先后顺序 */
export enum ModalOpenPriorityEnum {
  /**公告弹窗 */
  NoticeModal = 1,
  /** 易投流还款提现弹窗 */
  EasyCastingTipsModal = 2,
  /**客户合作审核弹窗 */
  InviteSupplierProcessModal = 3,
  /**店铺授权过期提醒弹窗 */
  ShopAuthExpiredRemindModal = 4,
}

export enum CategoryTreeTypeEnum {
  /**普通商品 */
  Goods = 1,
  /**组合商品 */
  CombineGoods = 2,
  /**仓库 */
  Warehouse = 3,
}

/** 店铺商品下载-downItemType */
export enum StoreGoodsDownLoadItemType {
  '出售中商品' = 1,
  '仓库中待上架的商品' = 2,
  '仓库中已售完的商品' = 3,
  '按链接或ID下载的商品' = 4, // 按链接或ID下载时的固定传参
}

/** 按时间下载店铺商品-商品范围 */
export enum StoreGoodsDownLoadTimeType {
  /** 按创建时间下载 */
  '创建时间' = 1,
  /** 按更新时间下载 */
  '更新时间' = 2,
  /** 下载全部商品 */
  '全部商品' = 3,
}

/** 店铺商品下载方式 */
export enum StoreGoodsDownloadType {
  '按时间' = 1,
  '按链接' = 2,
  '按ID' = 3,
}

/** 店铺商品下载操作 */
export enum StoreGoodsDownOperateType {
  仅下载 = 0,
  下载并生成本地商品 = 1,
}
