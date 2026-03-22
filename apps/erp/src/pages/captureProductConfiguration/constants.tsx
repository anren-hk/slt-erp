export enum ByKeyword {
  '不设置关键字' = 1,
  '仅抓取商品名称包含关键字的商品' = 2,
  '仅抓取商品名称不包含关键字的商品' = 3,
}

export enum FieldMappingTab {
  '单品字段对应规则' = ' 1',

  '组合品字段对应规则' = '2',
}

export enum BizTypeEnum {
  '商品' = 1,
  '组合商品' = 2,
}

/**
 * 单品字段对应规则 基本信息
 */
export enum GoodsBaseInfoFieldTypeEnum {
  '商品编码' = 1001,
  '商品名称' = 1002,
  '固定成本价' = 1003,
  '商家自建分类' = 1004,
  '自定义字段1-文本型' = 1005,
  '自定义字段2-文本型' = 1006,
  '自定义字段3-文本型' = 1007,
  '自定义字段4-文本型' = 1008,
  '自定义字段5-文本型' = 1009,
  '自定义字段6-文本型' = 1010,
  '自定义字段7-文本型' = 1011,
  '自定义字段8-文本型' = 1012,
  '自定义字段9-数值型' = 1013,
  '自定义字段10-数值型' = 1014,
  '自定义字段11-数值型' = 1015,
}

/**
 * 组合商品字段对应规则 基本信息
 */
export enum CombineGoodsBaseInfoFieldTypeEnum {
  '组合编码' = 2001,
  '组合名称' = 2002,
  '商家自建分类' = 2003,
  '固定成本价' = 2004,
  '定价' = 2005,
  '自定义字段1' = 2006,
  '自定义字段2' = 2007,
  '自定义字段3' = 2008,
  '自定义字段4' = 2009,
  '自定义字段5' = 2010,
  '自定义字段6' = 2011,
  '自定义字段7' = 2012,
  '自定义字段8' = 2013,
  '自定义字段9' = 2014,
  '自定义字段10' = 2015,
  '自定义字段11' = 2016,
}

/**
 * 组合商品字段对应规则 销售信息
 */
export enum CombineGoodsSalesSpecFieldTypeEnum {
  '重量' = 2017,
  '标准售价' = 2018,
  '最低售价' = 2019,
  '基础分销价' = 2020,
}

/**
 * 聚水潭 抓取商品属性
 */

export enum GoodsJSTInfoFieldTypeEnum {
  '成品' = 1,
  '半成品' = 2,
  '原材料' = 3,
  '包材' = 4,
}
/**
 * 单品字段对应规则 图书信息
 */
export enum GoodsBookInfoFieldTypeEnum {
  'ISBN' = 1016,
  '图书名称' = 1017,
  '图书定价' = 1018,
}

/**
 * 单品字段对应规则 销售规格
 */
export enum GoodSalesSpecFieldTypeEnum {
  '规格编码' = 1019,
  '规格名称' = 1020,
  '标准售价' = 1021,
  '最低售价' = 1022,
  '基础分销价' = 1023,
}

/**
 * 单品字段对应规则 存在删除关键词的字段
 */

export const goodsDelKeywordsFields = [GoodsBaseInfoFieldTypeEnum['商品名称']];

/**
 * 组合商品字段对应规则 存在删除关键词的字段
 */

export const combineGoodsDelKeywordsFields = [
  CombineGoodsBaseInfoFieldTypeEnum['组合名称'],
];

/**
 * 单品字段对应规则 必填字段
 */
export const goodsRequiredFields = [
  GoodsBaseInfoFieldTypeEnum['商品编码'],
  GoodsBaseInfoFieldTypeEnum['商品名称'],
  GoodsBookInfoFieldTypeEnum['ISBN'],
];

/**
 * 组合商品字段对应规则 必填字段
 */
export const combineGoodsRequiredFields = [
  CombineGoodsBaseInfoFieldTypeEnum['组合编码'],
  CombineGoodsBaseInfoFieldTypeEnum['组合名称'],
];

/**
 * 单品字段对应规则 disabled字段
 */
export const goodsDisabledFields = [
  GoodsBaseInfoFieldTypeEnum['商品编码'],
  GoodsBaseInfoFieldTypeEnum['商品名称'],
  GoodSalesSpecFieldTypeEnum['规格编码'],
];

/**
 * 组合商品字段对应规则 disabled字段
 */
export const combineGoodsDisabledFields = [
  CombineGoodsBaseInfoFieldTypeEnum['组合编码'],
  CombineGoodsBaseInfoFieldTypeEnum['组合名称'],
];

/**
 * 单品下拉字段类型枚举
 */
export enum GoodsOptionsFieldTypeEnum {
  '商品编码' = 1,
  '商品名称' = 2,
  '基本售价' = 3,
  '市场价' = 4,
  '成本价' = 5,
  '采购价' = 6,
  '其他价格1' = 7,
  '其他价格2' = 8,
  '其他价格3' = 9,
  '其他价格4' = 10,
  '其他价格5' = 11,
  '商品类目' = 12,
  '虚拟分类' = 13,
  '其它属性1' = 14,
  '其它属性2' = 15,
  '其它属性3' = 16,
  '其它属性4' = 17,
  '其它属性5' = 18,
  '其它属性6' = 19,
  '其它属性7' = 20,
  '其它属性8' = 21,
  '其它属性9' = 22,
  '其它属性10' = 23,
  '国标码' = 24,
  '颜色' = 25,
  '商品简称' = 26,
  '颜色及规格' = 27,
  '取明细固定成本' = 28,
  '组合成本价' = 29,
  '取明细定价' = 30,
  '取明细自定义字段9' = 31,
  '取明细自定义字段10' = 32,
  '取明细自定义字段11' = 33,
  '组合重量' = 34,
  '明细重量' = 35,
  '组合基本售价' = 36,
  '明细基本售价' = 37,
}

/**
 * 组合品下拉字段类型枚举
 */
export enum CombineGoodsOptionsFieldTypeEnum {
  '组合商品编码' = 1,
  '组合商品名称' = 2,
  '基本售价' = 3,
  '市场价' = 4,
  '成本价' = 5,
  '采购价' = 6,
  '其他价格1' = 7,
  '其他价格2' = 8,
  '其他价格3' = 9,
  '其他价格4' = 10,
  '其他价格5' = 11,
  '商品类目' = 12,
  '虚拟分类' = 13,
  '其它属性1' = 14,
  '其它属性2' = 15,
  '其它属性3' = 16,
  '其它属性4' = 17,
  '其它属性5' = 18,
  '其它属性6' = 19,
  '其它属性7' = 20,
  '其它属性8' = 21,
  '其它属性9' = 22,
  '其它属性10' = 23,
  '国标码' = 24,
  '颜色' = 25,
  '商品简称' = 26,
  '颜色及规格' = 27,
  '取明细固定成本' = 28,
  '组合成本价' = 29,
  '取明细定价' = 30,
  '取明细自定义字段9' = 31,
  '取明细自定义字段10' = 32,
  '取明细自定义字段11' = 33,
  '组合重量' = 34,
  '明细重量' = 35,
  '组合基本售价' = 36,
  '明细基本售价' = 37,
}
