export type QuickSearchProps = {
  /** 查询项label
   * @default 快速查询
   */
  label?: string;
  /**输入框值 */
  inputVal?: string;
  /** 输入框占位符 */
  placeholder?: string;
  /**输入框值改变 */
  onInputChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  /**查询 */
  handleQuery: () => void;
  /**重置 */
  handleReset: () => void;
  /** 是否自动查询（输入停止后自动触发查询） */
  autoSearch?: boolean;
};
