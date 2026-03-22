/**
 * 对应状态
 */
export enum MatchingStatus {
  Unmatched = 0,
  Matched = 1,
}

export const matchingStatusOptions = [
  { label: '未对应', value: MatchingStatus.Unmatched, type: 'error' },
  { label: '已对应', value: MatchingStatus.Matched, type: 'success' },
];

/**
 * 对应方式
 */
export enum MatchStyle {
  Manual = 1,
  Auto = 0,
  Distribution = 2,
}

export const matchStyleOptions = [
  { label: '手工对应', value: MatchStyle.Manual },
  { label: '自动对应', value: MatchStyle.Auto },
  { label: '铺货对应', value: MatchStyle.Distribution },
];
/***创建来源 */
export const createSourceOptions = [
  { label: '手工下载创建', value: 1 },
  { label: '自动下载创建', value: 2 },
  { label: '铺货自动创建', value: 3 },
];

/**
 * 状态
 */
export enum ItemSaleStatus {
  InWarehouse = 2,
  OnSale = 1,
}

export const itemSaleStatusOptions = [
  { label: '仓库中', value: ItemSaleStatus.InWarehouse },
  { label: '出售中', value: ItemSaleStatus.OnSale },
];

/**
 * 删除状态
 */
export enum DeleteFlag {
  未删除 = 0,
  已删除 = 1,
}
