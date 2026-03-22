import type { InputProps } from '@slt/base-ui';

export type InputWithSelectAddonProps = {
  /** 是否可输入
   * @default false
   */
  disabled?: boolean;
  /** 输入框props */
  inputProps?: Omit<InputProps, 'disabled' | 'value' | 'onChange'>;
  /**  */
  wrapperClassName?: string;
  /** 输入框内容 */
  value?: string;
  /** 输入内容 */
  onChange?: (value?: string) => void;
  /** 点击选择 */
  onClick?: () => void;
  /** 点击清空 */
  onClear?: () => void;
  /**是否展示清空按钮 */
  showClear?: boolean;
};
