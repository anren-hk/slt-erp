import type { IOption } from '@slt/base-ui';
import type { OptionGroupLayoutProps } from '../operableOptionGroup/components/optionGroupLayout/OptionGroupLayout.types';

export type GroupOptionType = Record<string, string | number>;

export type GroupListDTO = {
  key: string;
  title: string;
  options: GroupOptionType[];
};

export type CollapsibleCheckboxGroupProps = {
  /** CheckGroup列表 */
  groupList: GroupListDTO[];
  /** 最外层className */
  wrapperClassName?: string;
  /** 勾选的数据 */
  value?: IOption[];
  /**  */
  onChange?: (value: IOption[], options: GroupOptionType[]) => void;
} & Pick<
  OptionGroupLayoutProps,
  | 'addConfig'
  | 'fieldNames'
  | 'highLightValue'
  | 'operateConfig'
  | 'optionConfig'
>;
