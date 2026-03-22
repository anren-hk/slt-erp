export enum PageType {
  GoodsInfoSync = 'goodsInfoSync',
  CombinationGoodsSync = 'combinationGoodsSync',
  DistributeGoodsSync = 'distributeGoodsSync',
  StoreGoodsSync = 'storeGoodsSync',
}

/**
 * 供货状态 1 供货中 2 停止供货
 */
export enum AvailabilityEnum {
  Supply = 1,
  StopSupply = 2,
}

export const availabilityOptions = [
  {
    label: '供货中',
    value: AvailabilityEnum.Supply,
  },
  {
    label: '停止供货',
    value: AvailabilityEnum.StopSupply,
  },
];

/**
 * 分销商等级
 */
export const distributorLevelMap = [
  {
    label: '一级分销商',
    value: 1,
  },
  {
    label: '二级分销商',
    value: 2,
  },
  {
    label: '三级分销商',
    value: 3,
  },
  {
    label: '四级分销商',
    value: 4,
  },
  {
    label: '五级分销商',
    value: 5,
  },
];

/**
 * 可见类型
 * 1 所有人可见
 * 2 仅我的分销商可见
 */
export enum VisibleTypeEnum {
  AllDistributor = '1',
  MyDistributor = '2',
}
export const visibleTypeMap = [
  {
    label: '所有人可见',
    value: VisibleTypeEnum.AllDistributor,
  },
  {
    label: '仅已合作客户可见',
    value: VisibleTypeEnum.MyDistributor,
  },
];

/**
 * 可见范围
 * 1: 已合作分销商 2:指定分销商 3:排除分销商
 */
export enum VisibleRangeEnum {
  CooperateDistributor = '1',
  SpecifiedDistributor = '2',
  ExcludeDistributor = '3',
}

export const visibleRangeMap = [
  {
    label: '全部合作客户可见',
    value: VisibleRangeEnum.CooperateDistributor,
  },
  {
    label: '指定合作客户可见',
    value: VisibleRangeEnum.SpecifiedDistributor,
  },
  {
    label: '指定合作客户不可见',
    value: VisibleRangeEnum.ExcludeDistributor,
  },
];

/**
 * 设置选品规则
 * 1 均可选品
 * 2 指定分销商可选品
 * 3 指定分销商不可选品
 */
export enum SelectionTypeEnum {
  AllDistributor = '1',
  SpecifiedDistributor = '2',
  ExcludeDistributor = '3',
}

export const selectionTypeMap = [
  {
    label: '已合作客户可选品',
    value: SelectionTypeEnum.AllDistributor,
  },
  {
    label: '指定客户可选品',
    value: SelectionTypeEnum.SpecifiedDistributor,
  },
  {
    label: '指定客户不可选品',
    value: SelectionTypeEnum.ExcludeDistributor,
  },
];

/**
 * 上架状态
 * 0：未上架，1：已上架，2：已下架 3：强制下架；4：供应商下架
 */
export enum MarketStatusEnum {
  UnShelves = 0,
  Shelves = 1,
  Offline = 2,
  ForceOffline = 3,
  SupplierOffline = 4,
}

export const marketStatusMap = [
  {
    label: '未上架',
    value: MarketStatusEnum.UnShelves,
  },
  {
    label: '已上架',
    value: MarketStatusEnum.Shelves,
  },
  {
    label: '已下架',
    value: MarketStatusEnum.Offline,
  },
  {
    label: '平台强制下架',
    value: MarketStatusEnum.ForceOffline,
  },
  {
    label: '供应商下架',
    value: MarketStatusEnum.SupplierOffline,
  },
];
