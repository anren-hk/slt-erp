export type ColumnSettingConfig = {
  /**
   * 禁用列设置中排序
   */
  disableSort?: boolean;
  /**
   * 禁用列设置中修改名称
   */
  disableChangeName?: boolean;
  /**
   * 禁用列设置中冻结
   */
  disableFixed?: boolean;
  /**
   * 禁用列设置中显示
   */
  disableVisible?: boolean;
  /**
   * 列设置中自定义列名渲染
   */
  columnTitleRender?: (options: {
    columns: { key: string; title: string }[];
  }) => React.ReactNode;
};

export interface SettingDataType {
  key: string;
  parentKey: string[];
  title: string;
  isChild: boolean;
  /**
   * 主要是为了处理额外的情况
   */
  isFixedRight?: boolean;
  showTitle?: string;
  fixed?: boolean;
  visible?: boolean;
  config?: ColumnSettingConfig;
  children?: SettingDataType[];
}
