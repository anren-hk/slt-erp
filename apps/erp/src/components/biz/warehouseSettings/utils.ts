/** 对接类型 */
export enum DockingTypeEnum {
  /** 奇门 */
  QIMEN = '1',
}

export const dockingTypeMap = [
  {
    label: '奇门',
    value: DockingTypeEnum.QIMEN,
  },
];

/** 店铺名称 */
export enum ShopNameEnum {
  /** 分销商名称 */
  DistributorName = 1,
  /** 自定义名称 */
  CustomName = 2,
}

export const shopNameMap = [
  {
    label: '分销商名称',
    value: ShopNameEnum.DistributorName,
  },
  {
    label: '自定义名称',
    value: ShopNameEnum.CustomName,
  },
];

export enum AppKeyConfigTypeEnum {
  WMS = '1',
  OMS = '2',
}

/**
 * 推送方式：
 * 1- 未同步商品
 * 2- 待更新商品
 * 3- 自定义筛选
 */
export enum PushTypeEnum {
  UnSynced = 1,
  PendingUpdate = 2,
  CustomFilter = 3,
}

export enum CloudWarehouseBindingType {
  普通云仓 = '0',
  供应商云仓 = '1',
}

export enum GoodsOwnerBindingType {
  普通货主 = '0',
  分销商货主 = '1',
}
