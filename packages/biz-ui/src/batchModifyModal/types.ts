export type PriceCalculateType = {
  basicPrice: BillGetCalculatePriceType | string; // 价格,
  percentage: number; // 百分比,
  operator: number; // 操作符,
  fixedValue: number; // 固定值,
  isNumberCustomFiled: boolean; // 是否是数字自定义字段,
};

export enum BillGetCalculatePriceType {
  '基础分销价' = 1,
  '固定成本价' = 2,
  '最低售价' = 3,
  '标准售价' = 4,
  '定价' = 5,
  '仓库成本价' = 6,
  '供应商价格' = 7,
  '客户价格' = 8,
  '自定义数值字段' = 9,
}
