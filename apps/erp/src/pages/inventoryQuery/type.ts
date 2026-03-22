export enum DimensionType {
  '商品维度' = 1,
  '规格维度' = 2,
}

export enum InventoryDimensionType {
  '商品维度' = '商品维度',
  '规格维度' = '规格维度',
}

export enum NumberFilterType {
  '不显示实际库存为0' = 1,
  '只显示实际库存为0' = 2,
  '不显示实际库存为负' = 3,
  '只显示实际库存为负' = 4,
}
