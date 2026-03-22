/**
 * @description 类目属性特征定义
 */
export interface JDCategoryFeature {
  /** 特征键也就是描述这个属性的一些东西 */
  key: string;
  /** 特征值 */
  fvalue: string;
  /** 特征中文含义 */
  cn: string;
}

/**
 * @description 属性值定义
 */
export interface JDCategoryAttributeValue {
  /**
   * 属性值ID
   * @remarks 可能为 0？
   */
  id: number;
  /** 关联的属性ID */
  attrId: number;
  /** 类目ID */
  catId: number;
  /** 属性值名称 */
  name: string;
  /** 排序 */
  orderSort: number;
  /** 属性值特征列表 */
  features: JDCategoryFeature[];
}

/**
 * @description 属性组定义
 */
export interface JDCategoryAttributeGroup {
  /** 属性组ID */
  id: number;
  /** 属性组名称 */
  name: string;
  /** 属性组排序 */
  orderSort: number;
  /** 属性组特征列表 (示例中为空，但结构上可能包含) */
  features: JDCategoryFeature[];
}

/**
 * @description 属性类型枚举
 */
export enum JDCategoryAttributeType {
  /** 1: 关键属性 */
  KEY = 1,
  /** 2: 不变属性 */
  IMMUTABLE = 2,
  /** 3: 可变属性 */
  MUTABLE = 3,
  /** 4: 销售属性 */
  SALES = 4,
}

/**
 * @description 输入类型枚举
 */
export enum JDCategoryInputType {
  /** 1: 单选 */
  单选 = 1,
  /** 2: 多选 */
  多选 = 2,
  /** 3: 单行文本输入 */
  单行文本 = 3,
  /** 4: 日期年最终被转为3并添加xzdate4标记 */
  /** 5: 日期月最终被转为3并添加xzdate7标记 */
  /** 6: 日期日最终被转为3并添加xzdate标记 */
  /** 7: 数值类型输入最终被转为3并添加xznum标记 */
  /** 8: 多行文本类型输入 */
  多输入多单位 = 10,
  /** 11: 下拉菜单类型输入 */
  下拉菜单 = 11,
  /** 12: 经纬度 */
  经纬度 = 12,
  /** 13: 时间选择器 */
  时间选择器 = 13,
  /** 14: 可输入下拉菜单 */
  分层属性 = 15,
}

/**
 * @description 单个类目属性的完整定义
 */
export interface JDCategoryAttribute {
  /** 属性ID */
  id: string;
  /** 属性名称 */
  name: string;
  /** 类目ID */
  catId: number;
  /** 排序 */
  orderSort: number;
  /** 属性类型 */
  attributeType: JDCategoryAttributeType;
  /** 输入方式 */
  inputType: JDCategoryInputType;
  /** 是否支持图文 (示例中可能为图片路径或null) */
  graphic: string | null;
  /** 是否必填 */
  isRequired: boolean;
  /** 类目属性特征列表 */
  features: JDCategoryFeature[];
  /** 属性值列表 (对于文本输入类型可能为空数组) */
  attrValueList: JDCategoryAttributeValue[];
  /** 属性所属分组 (可能为null) */
  attrGroup: JDCategoryAttributeGroup | null;
  /** 原始类目ID (可能与catId相同或不同，取决于具体业务) */
  originCategoryId: number;
}

/**
 * @description 京东类目属性查询接口 (jingdong.category.read.findAttrsByCategoryIdUnlimitCate) 的响应体类型
 */
export type JDCategoryAttrResponse = JDCategoryAttribute[];
