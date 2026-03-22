export type OrderStructure = {
  key: string;
  children?: OrderStructure[];
};

export type NestedStructure<T> = {
  key: string;
  value?: T;
  children?: NestedStructure<T>[];
};

export interface LayoutConfigItem {
  /**
   * 配置类型：table 或 form
   */
  type?: 'table' | 'form';
  /**
   * 列宽配置(存储变化列宽)
   */
  columnsWidth?: NestedStructure<number>[];
  /**
   * 列显隐配置(存储变化列显隐)
   */
  columnsHidden?: NestedStructure<boolean>[];
  /**
   * 列排序配置(存储变化列排序)
   */
  columnsOrder?: OrderStructure[];
  /**
   * 列固定配置(存储变化列固定)
   */
  columnsFixed?: NestedStructure<boolean>[];
  /**
   * 列名配置(存储变化列名)
   */
  columnsName?: NestedStructure<string>[];
  /**
   * 存储表格分页数量
   */
  pageSize?: number;
}

const layoutConfig = new Map<string, LayoutConfigItem>();

/**
 * 初始化表格布局配置
 */
const initLayoutConfig = (data: Record<string, LayoutConfigItem>) => {
  Object.entries(data).forEach(([key, value]) => {
    layoutConfig.set(key, value);
  });
};

/**
 * 清空表格布局配置
 */
const clearLayoutConfig = () => {
  layoutConfig.clear();
};

/**
 * 设置表格布局配置
 * @param id 表格id
 * @param data 表格布局配置（只更新变化的项，需要一项的所有类型）
 */
const setLayoutConfigById = (id: string, data: LayoutConfigItem) => {
  const current = layoutConfig.get(id) || {};

  layoutConfig.set(id, { ...current, ...data });
};

/**
 * 获取表格/表单布局配置
 * @param id 表格id
 * @returns 表格布局配置
 */
const getLayoutConfigById = (id: string) => {
  return layoutConfig.get(id) || {};
};

export {
  initLayoutConfig,
  clearLayoutConfig,
  setLayoutConfigById,
  getLayoutConfigById,
};
