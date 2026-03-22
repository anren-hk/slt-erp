export enum GoodsSkuDistributionType {
  '商品' = '1',
  '分销' = '2',
  '组合' = '3',
  '分销组合' = '4',
}

export const distributionTypeMap = Object.freeze<
  Record<GoodsSkuDistributionType, string>
>({
  [GoodsSkuDistributionType['商品']]: '商品',
  [GoodsSkuDistributionType['分销']]: '分销',
  [GoodsSkuDistributionType['组合']]: '自有组合',
  [GoodsSkuDistributionType['分销组合']]: '分销组合',
});

export const defaultDistributionTypes: Array<GoodsSkuDistributionType> = [
  GoodsSkuDistributionType['商品'],
  GoodsSkuDistributionType['分销'],
];

/**商品类型 */
export enum GoodsTypeEnum {
  '组合' = 2,
}
