/** 最大选择店铺数量 */
export const maxSelectShopCount = 20;

export enum DuplicateProducts {
  '跳过重复商品' = 1,
  '重复铺货' = 2,
}

export const duplicateProductsOptions = [
  {
    label: '跳过重复商品',
    value: DuplicateProducts['跳过重复商品'],
  },
  {
    label: '重复铺货',
    value: DuplicateProducts['重复铺货'],
  },
];
