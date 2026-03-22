import type { CommonRecord } from '@slt/base-utils';

export type QuerySchemeListDTO = {
  /**查询方案id */
  id: string;
  /**查询方案名称 */
  schemeName: string;
  /**统计数量 */
  statisticsCount?: number;
  /**系统方案：1、自定义方案：2 */
  systemFlag: number;
  /**显示：1 、隐藏：2*/
  showFlag: number;
  /**是否是自己创建的查询方案 */
  selfFlag: number;
  /**查询条件 */
  query: CommonRecord;
  /**共享人名称 */
  shareUserName?: string;
  /**查询方案tab类型-1:按钮、2:下拉框*/
  tabType: number;
  /**当tabType为下拉框时配置项 */
  customTab: CustomTabDTO;
};

export type CustomTabDTO = {
  /**表单项-name */
  name: string;
  /**默认选中项 */
  defaultSelectedKey: string;
  /**下拉框options */
  options: {
    key: number;
    value: string;
  }[];
};

export type OmsQuerySchemeSaveUpdateParams = {
  /**查询方案名称 */
  schemeName: string;
  /**查询表单值 */
  query: CommonRecord;
  /**业务模块标识 */
  module: number;
  /**是否覆盖同名查询方案 1:是、0:否 */
  coverFlag: number;
};

export type OmsQuerySchemeShowParams = {
  /**查询方案id */
  querySchemeIdList: string[];
  /**显示：1 、隐藏：0 */
  showFlag: number;
};

export type OmsQuerySchemeCopyParams = {
  id: string;
  /**是否覆盖同名查询方案 1:是、0:否 */
  coverFlag: number;
};

export type OmsQuerySchemeSortParams = {
  changeSortDetailList: { id: string; afterSort: number }[];
};
